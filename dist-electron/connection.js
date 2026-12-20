import { app, BrowserWindow, dialog, ipcMain, safeStorage, shell } from 'electron';
import { readFile, rename, rm, stat, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { apiError, authorize, LoginRequired, message, parseClient, PublicError, refreshToken, revoke, } from './google.js';
import { getChannel, getReport, getUploads } from './youtube.js';
const destinations = {
    author: 'https://github.com/LiamardoR',
    issues: 'https://github.com/LiamardoR/CreatorOS/issues',
    updates: 'https://github.com/LiamardoR/CreatorOS/releases',
    terms: 'https://www.youtube.com/t/terms',
    google: 'https://policies.google.com/privacy',
    data: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com',
    analytics: 'https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com',
    audience: 'https://console.cloud.google.com/auth/audience',
    clients: 'https://console.cloud.google.com/auth/clients',
    permissions: 'https://myaccount.google.com/connections',
};
class ConnectionManager {
    vault = join(app.getPath('userData'), app.isPackaged ? 'google-desktop.bin' : 'google-dev.bin');
    credentials;
    access;
    renewal;
    playlist;
    next;
    pending;
    attempt;
    state = { connected: false, configured: false, uploads: [] };
    async store(next) {
        try {
            if (!next)
                await rm(this.vault, { force: true });
            else {
                if (!(await safeStorage.isAsyncEncryptionAvailable()))
                    throw new Error();
                const encrypted = await safeStorage.encryptStringAsync(JSON.stringify(next));
                await writeFile(this.vault + '.tmp', encrypted, { mode: 0o600 });
                await rename(this.vault + '.tmp', this.vault);
            }
            this.credentials = next;
        }
        catch {
            throw new PublicError('Windows could not save the encrypted Google connection. Check disk space and permissions.');
        }
    }
    async importClient(path) {
        try {
            if ((await stat(path)).size > 65536)
                throw new PublicError('Choose a Google Desktop app OAuth JSON file.');
            const client = parseClient(await readFile(path, 'utf8'));
            await this.store({ client });
        }
        catch (error) {
            if (error instanceof PublicError)
                throw error;
            throw new PublicError('The Google client file could not be read. Check App owner settings.');
        }
    }
    async restore() {
        try {
            const encrypted = await readFile(this.vault);
            const { result, shouldReEncrypt } = await safeStorage.decryptStringAsync(encrypted);
            this.credentials = JSON.parse(result);
            if (shouldReEncrypt)
                await this.store(this.credentials);
        }
        catch (error) {
            if (error.code === 'ENOENT') {
                // An owner can provision this Windows profile before its first interactive launch.
                // An existing encrypted registration always wins. Never scan for credentials.
                const path = process.env.CREATOROS_GOOGLE_CLIENT_FILE;
                if (path)
                    await this.importClient(path);
            }
            else {
                this.state = { configured: true, connected: true, needsLogin: true, uploads: [] };
                throw new PublicError('Could not read the saved Google connection. Disconnect locally and import your Desktop app JSON again.');
            }
        }
    }
    async accept(token) {
        if (token.refresh_token && token.refresh_token !== this.credentials?.refresh)
            await this.store({ client: this.credentials.client, refresh: token.refresh_token });
        this.access = { token: token.access_token, expires: Date.now() + (token.expires_in || 3600) * 1000 };
        return token.access_token;
    }
    async getAccess(rejected) {
        if (this.access && this.access.expires > Date.now() + 60000 && this.access.token !== rejected)
            return this.access.token;
        const stored = this.credentials;
        if (!stored?.refresh)
            throw new LoginRequired('Sign in to YouTube again in Settings.');
        this.renewal ??= refreshToken(stored.client, stored.refresh)
            .then((token) => this.accept(token))
            .finally(() => {
            this.renewal = undefined;
        });
        return this.renewal;
    }
    query = async (path, params) => {
        const analytics = path === 'reports';
        const url = new URL(analytics
            ? 'https://youtubeanalytics.googleapis.com/v2/reports'
            : 'https://youtube.googleapis.com/youtube/v3/' + path);
        url.search = new URLSearchParams(params).toString();
        const request = (token) => fetch(url, {
            headers: { Authorization: 'Bearer ' + token },
            signal: AbortSignal.timeout(20000),
            redirect: 'error',
        });
        const token = await this.getAccess();
        let response = await request(token);
        if (response.status === 401)
            response = await request(await this.getAccess(token));
        if (!response.ok) {
            const body = await response.json().catch(() => null);
            const reason = [body?.error?.errors?.[0]?.reason, body?.error?.details?.[0]?.reason].join(' ');
            throw apiError(response.status, reason, analytics);
        }
        return response.json();
    };
    async sync() {
        this.state = { configured: true, connected: true, uploads: [] };
        this.next = undefined;
        this.playlist = undefined;
        const { account, playlist } = await getChannel(this.query);
        this.playlist = playlist;
        this.state.channel = account;
        this.state.syncedAt = Date.now();
        const [videos, report] = await Promise.allSettled([
            playlist ? getUploads(this.query, playlist) : Promise.resolve({ uploads: [], next: undefined }),
            getReport(this.query, account.id),
        ]);
        if (videos.status === 'fulfilled') {
            this.state.uploads = videos.value.uploads;
            this.next = videos.value.next;
            this.state.hasMore = Boolean(this.next);
        }
        else
            this.state.videoError = message(videos.reason);
        if (report.status === 'fulfilled')
            this.state.report = report.value;
        else
            this.state.reportError = message(report.reason);
        for (const outcome of [videos, report]) {
            if (outcome.status === 'rejected' && outcome.reason instanceof LoginRequired)
                throw outcome.reason;
        }
    }
    async perform(action, window) {
        this.state.error = undefined;
        this.state.notice = undefined;
        switch (action) {
            case 'initialize':
                await this.restore();
                this.state.configured = !!this.credentials;
                if (this.credentials?.refresh)
                    await this.sync();
                return;
            case 'configure': {
                if (this.state.connected)
                    throw new PublicError('Disconnect your channel before changing clients.');
                const selection = await dialog.showOpenDialog(window, {
                    title: 'Import Google Desktop app JSON',
                    properties: ['openFile'],
                    filters: [{ name: 'Google OAuth client', extensions: ['json'] }],
                });
                if (selection.canceled)
                    return;
                await this.importClient(selection.filePaths[0]);
                this.state = {
                    configured: true,
                    connected: false,
                    uploads: [],
                    notice: 'Desktop client saved. Sign in to choose a channel.',
                };
                return;
            }
            case 'forget':
                if (this.state.connected)
                    throw new PublicError('Disconnect your channel first.');
                await this.store();
                this.state = { configured: false, connected: false, uploads: [] };
                return;
            case 'login': {
                if (!this.credentials)
                    throw new PublicError('Import a Google Desktop app JSON file first.');
                this.attempt = new AbortController();
                try {
                    const token = await authorize(this.credentials.client, (url) => shell.openExternal(url), this.attempt.signal);
                    await this.accept(token);
                }
                finally {
                    this.attempt = undefined;
                    if (!window.isDestroyed()) {
                        if (window.isMinimized())
                            window.restore();
                        window.focus();
                    }
                }
                await this.sync();
                return;
            }
            case 'refresh':
                if (this.credentials?.refresh)
                    await this.sync();
                return;
            case 'more': {
                if (!this.playlist || !this.next || !this.state.connected)
                    return;
                const result = await getUploads(this.query, this.playlist, this.next);
                const known = new Set(this.state.uploads.map((item) => item.id));
                this.state.uploads.push(...result.uploads.filter((item) => !known.has(item.id)));
                this.next = result.next;
                this.state.hasMore = !!this.next;
                return;
            }
            case 'disconnect': {
                const previous = this.credentials;
                await this.store(previous && { client: previous.client });
                this.access = undefined;
                this.playlist = this.next = undefined;
                this.state = { configured: !!previous, connected: false, uploads: [] };
                const revoked = previous?.refresh && (await revoke(previous.refresh).catch(() => false));
                this.state.notice = revoked
                    ? 'Disconnected from Google.'
                    : 'Disconnected locally. Remove any remaining permission in Google Account connections.';
                return;
            }
            default:
                throw new PublicError('Unknown account action.');
        }
    }
    cancel() {
        this.attempt?.abort();
    }
    run(action, window) {
        if (this.pending)
            return this.pending;
        this.pending = this.perform(action, window)
            .catch((error) => {
            this.state.error = message(error);
            if (error instanceof LoginRequired)
                this.state.needsLogin = true;
        })
            .then(() => this.state)
            .finally(() => {
            this.pending = undefined;
        });
        return this.pending;
    }
}
export function registerConnection(dev) {
    const manager = new ConnectionManager();
    const allowed = dev
        ? 'http://127.0.0.1:5173/'
        : pathToFileURL(join(app.getAppPath(), 'dist', 'index.html')).href;
    function trusted(event) {
        const win = BrowserWindow.fromWebContents(event.sender);
        if (!win || event.senderFrame !== event.sender.mainFrame || event.senderFrame.url !== allowed)
            throw new Error('Invalid caller');
        return win;
    }
    ipcMain.handle('youtube:run', (event, action) => manager.run(action, trusted(event)));
    ipcMain.handle('youtube:cancel', (event) => {
        trusted(event);
        manager.cancel();
    });
    ipcMain.handle('youtube:setup', (event, destination) => {
        trusted(event);
        const docs = { notices: 'NOTICES.txt', privacy: 'PRIVACY.txt', guide: 'YOUTUBE.txt' };
        if (typeof destination === 'string' && Object.hasOwn(docs, destination))
            return shell.openPath(join(app.getAppPath(), 'dist', docs[destination]));
        if (typeof destination === 'string' && Object.hasOwn(destinations, destination))
            return shell.openExternal(destinations[destination]);
    });
    app.once('before-quit', () => manager.cancel());
}
