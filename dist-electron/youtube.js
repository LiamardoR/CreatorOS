import { LoginRequired, PublicError, message } from './google.js';
function count(value) {
    return value !== undefined && /^\d+$/.test(value) ? Number(value) : null;
}
function image(snippet) {
    const urls = snippet.thumbnails;
    for (const item of [urls?.medium, urls?.high, urls?.default]) {
        if (item?.url &&
            /^https:\/\/(?:[a-z0-9-]+\.)*(ytimg\.com|ggpht\.com|googleusercontent\.com)\//i.test(item.url))
            return item.url;
    }
}
export async function getChannel(query) {
    const response = await query('channels', {
        part: 'snippet,statistics,contentDetails',
        mine: 'true',
        fields: 'items(id,snippet(title,customUrl,thumbnails),contentDetails/relatedPlaylists/uploads,statistics(subscriberCount,viewCount,videoCount))',
    });
    const item = response.items?.[0];
    if (!item)
        throw new PublicError('No YouTube channel found. Sign in with the account or Brand Account that owns your channel.');
    const account = {
        id: item.id,
        title: item.snippet.title,
        handle: item.snippet.customUrl || '',
        avatar: image(item.snippet),
        subscribers: count(item.statistics?.subscriberCount),
        lifetimeViews: count(item.statistics?.viewCount),
        publicVideos: count(item.statistics?.videoCount),
    };
    return { account, playlist: item.contentDetails?.relatedPlaylists?.uploads };
}
export function duration(value = '') {
    const parts = /^P(?:(\d+)D)?T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
    if (!parts)
        return '';
    const hours = Number(parts[1] || 0) * 24 + Number(parts[2] || 0);
    const mins = Number(parts[3] || 0), seconds = Number(parts[4] || 0);
    const pad = (v) => String(v).padStart(2, '0');
    return (hours ? hours + ':' + pad(mins) : mins) + ':' + pad(seconds);
}
export async function getUploads(query, playlistId, pageToken = '') {
    const list = await query('playlistItems', {
        playlistId,
        part: 'contentDetails',
        maxResults: '50',
        fields: 'nextPageToken,items/contentDetails/videoId',
        ...(pageToken && { pageToken }),
    });
    const ids = (list.items ?? []).flatMap((item) => item.contentDetails?.videoId ? [item.contentDetails.videoId] : []);
    const uploads = [];
    if (ids.length) {
        const result = await query('videos', {
            id: ids.join(','),
            part: 'snippet,contentDetails,statistics,status',
            fields: 'items(id,snippet(title,publishedAt,thumbnails),contentDetails/duration,statistics(viewCount,likeCount,commentCount),status/privacyStatus)',
        });
        const details = new Map(result.items?.map((item) => [item.id, item]));
        for (const id of ids) {
            const item = details.get(id);
            if (!item)
                continue; // Deleted and otherwise unavailable items can be absent from videos.list.
            uploads.push({
                id,
                title: item.snippet.title,
                thumbnail: image(item.snippet),
                published: Date.parse(item.snippet.publishedAt),
                duration: duration(item.contentDetails?.duration),
                visibility: item.status?.privacyStatus ?? 'Unknown',
                views: count(item.statistics?.viewCount),
                likes: count(item.statistics?.likeCount),
                comments: count(item.statistics?.commentCount),
            });
        }
    }
    return { uploads, next: list.nextPageToken };
}
export function moveDate(date, offset) {
    const d = new Date(date + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
}
function pacificDay() {
    const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).formatToParts();
    const segment = (key) => parts.find((p) => p.type === key).value;
    return [segment('year'), segment('month'), segment('day')].join('-');
}
function tableRows(table) {
    const names = table.columnHeaders?.map((column) => column.name) ?? [];
    return (table.rows ?? []).map((row) => Object.fromEntries(names.map((name, index) => [name, row[index]])));
}
function metric(value) {
    const number = Number(value);
    if (value == null || !Number.isFinite(number))
        throw new PublicError('The YouTube report is incomplete. Refresh to try again.');
    return number;
}
export async function getReport(query, channelId) {
    const ids = 'channel==' + channelId;
    const endDate = moveDate(pacificDay(), -1);
    // Include a buffer for reporting latency, followed by two full 90-day periods.
    const startDate = moveDate(endDate, -193);
    const daily = await query('reports', {
        ids,
        startDate,
        endDate,
        dimensions: 'day',
        metrics: 'views,estimatedMinutesWatched,subscribersGained,subscribersLost',
        sort: 'day',
    });
    const rows = tableRows(daily).map((item) => ({
        date: String(item.day),
        views: metric(item.views),
        minutes: metric(item.estimatedMinutesWatched),
        subscribers: metric(item.subscribersGained),
        lost: metric(item.subscribersLost),
    }));
    if (!rows.length)
        throw new PublicError('YouTube has no daily analytics for this channel yet.');
    const through = rows.at(-1).date;
    const report = { through, requestedEnd: endDate, rows, traffic: {}, watchMinutes: {} };
    // A single period total avoids accumulating rounding errors from daily minutes.
    await Promise.all([7, 28, 90].map(async (days) => {
        try {
            const result = await query('reports', {
                ids,
                startDate: moveDate(through, 1 - days),
                endDate: through,
                metrics: 'estimatedMinutesWatched',
            });
            const minutes = tableRows(result)[0]?.estimatedMinutesWatched;
            if (minutes != null)
                report.watchMinutes[days] = metric(minutes);
        }
        catch (error) {
            if (error instanceof LoginRequired)
                throw error;
            // Keep daily figures when YouTube cannot supply an aggregate.
        }
    }));
    // Request each exact interval, so low-volume sources can be included at aggregate level.
    await Promise.all([7, 28, 90].map(async (days) => {
        try {
            const table = await query('reports', {
                ids,
                startDate: moveDate(through, 1 - days),
                endDate: through,
                dimensions: 'insightTrafficSourceType',
                metrics: 'views',
            });
            const sources = tableRows(table).map((item) => ({
                name: String(item.insightTrafficSourceType),
                views: metric(item.views),
            }));
            report.traffic[days] = sources.sort((a, b) => b.views - a.views);
        }
        catch (error) {
            if (error instanceof LoginRequired)
                throw error;
            report.trafficError = message(error);
        }
    }));
    return report;
}
