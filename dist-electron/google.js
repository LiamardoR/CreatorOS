import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
export const scopes = [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/yt-analytics.readonly',
];
export class PublicError extends Error {
}
export class LoginRequired extends PublicError {
}
export function message(error) {
    return error instanceof PublicError
        ? error.message
        : 'Could not reach Google. Check your connection and try again.';
}
export function parseClient(text) {
    const invalid = new PublicError('Choose the original OAuth JSON for a Desktop app. Web clients and API keys cannot be used.');
    let installed;
    try {
        installed = JSON.parse(text.replace(/^\uFEFF/, '')).installed;
    }
    catch {
        throw invalid;
    }
    if (typeof installed?.client_id !== 'string' ||
        !/^[\w.-]+\.apps\.googleusercontent\.com$/.test(installed.client_id))
        throw invalid;
    if (installed.client_secret !== undefined && typeof installed.client_secret !== 'string')
        throw invalid;
    // Ignore all URLs in the file. Only Google endpoints defined in this module receive tokens.
    return {
        client_id: installed.client_id,
        ...(installed.client_secret && { client_secret: installed.client_secret }),
    };
}
async function postToken(client, grant) {
    const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        body: new URLSearchParams({ ...client, ...grant }),
        redirect: 'error',
        signal: AbortSignal.timeout(20000),
    });
    const data = (await response.json());
    if (data.error === 'invalid_grant')
        throw new LoginRequired('Google access has expired or was revoked. Sign in again.');
    if (data.error === 'invalid_client' || data.error === 'unauthorized_client')
        throw new LoginRequired('Google rejected this OAuth client. Check your Desktop app JSON in Settings.');
    if (!response.ok || !data.access_token)
        throw new PublicError('Google could not finish sign-in. Check your OAuth setup and try again.');
    if (data.scope && !scopes.every((scope) => data.scope.split(' ').includes(scope))) {
        throw new LoginRequired('Allow both read-only YouTube permissions when you sign in.');
    }
    return data;
}
export function refreshToken(client, refresh) {
    return postToken(client, { grant_type: 'refresh_token', refresh_token: refresh });
}
export async function revoke(refresh) {
    const response = await fetch('https://oauth2.googleapis.com/revoke', {
        method: 'POST',
        body: new URLSearchParams({ token: refresh }),
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
    });
    return response.ok;
}
// Each attempt owns a random, IPv4-loopback-only listener. Never reflect the query in the browser.
export async function authorize(client, open, signal) {
    const verifier = randomBytes(64).toString('base64url');
    const challenge = createHash('sha256').update(verifier).digest('base64url');
    const state = randomBytes(32).toString('base64url');
    const server = createServer({ requestTimeout: 8000, headersTimeout: 8000 });
    const cancelled = new PublicError('Sign-in cancelled.');
    try {
        await new Promise((resolve, reject) => {
            server.once('error', () => reject(new PublicError('Could not start the local Google sign-in callback.')));
            server.listen(0, '127.0.0.1', resolve);
        });
        const address = server.address();
        if (!address || typeof address === 'string')
            throw new PublicError('Local sign-in is unavailable.');
        const host = '127.0.0.1:' + address.port;
        const redirect_uri = 'http://' + host + '/';
        const params = new URLSearchParams({
            client_id: client.client_id,
            redirect_uri,
            response_type: 'code',
            state,
            code_challenge: challenge,
            code_challenge_method: 'S256',
            scope: scopes.join(' '),
            access_type: 'offline',
            prompt: 'select_account consent',
        });
        const code = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => finish(new PublicError('Sign-in timed out. Try connecting again.')), 180000);
            const stop = () => finish(cancelled);
            function finish(result) {
                clearTimeout(timeout);
                signal.removeEventListener('abort', stop);
                if (typeof result === 'string')
                    resolve(result);
                else
                    reject(result);
            }
            if (signal.aborted)
                return stop();
            signal.addEventListener('abort', stop, { once: true });
            server.on('request', (req, res) => {
                res.setHeader('Cache-Control', 'no-store');
                res.setHeader('Referrer-Policy', 'no-referrer');
                res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'");
                res.setHeader('Connection', 'close');
                const path = req.url ?? '';
                const query = new URLSearchParams(path.slice(2));
                if (req.method !== 'GET' ||
                    req.headers.host !== host ||
                    !path.startsWith('/?') ||
                    query.get('state') !== state) {
                    res.writeHead(400).end('Invalid sign-in request.');
                    return;
                }
                const result = query.get('code');
                res.setHeader('Content-Type', 'text/html; charset=utf-8');
                const declined = !result || query.has('error');
                res.end(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
          <title>CreatorOS · YouTube</title>
          <style>body{margin:0;background:#101012;color:#fff;display:grid;place-items:center;min-height:100svh;font:16px/1.5 system-ui}
          main{margin:20px;background:#19191d;padding:32px;border:1px solid #36343f;border-radius:18px;max-width:420px}
          strong{color:#b89aff}h1{font-size:26px;letter-spacing:-.03em;margin:20px 0 8px}p{color:#bcbcc6;margin:0}</style>
          <main><strong>CreatorOS</strong><h1>${declined ? 'Sign-in cancelled' : 'Return to CreatorOS'}</h1>
          <p>${declined ? 'You can try again from the app.' : 'CreatorOS is checking your YouTube connection.'} You can close this tab.</p></main></html>`);
                if (!result || query.has('error'))
                    finish(new PublicError('Google sign-in was declined. You can try again at any time.'));
                else
                    finish(result);
            });
            open('https://accounts.google.com/o/oauth2/v2/auth?' + params).catch(() => finish(new PublicError('Could not open your default browser.')));
        });
        server.close();
        if (signal.aborted)
            throw cancelled;
        const token = await postToken(client, {
            code,
            code_verifier: verifier,
            redirect_uri,
            grant_type: 'authorization_code',
        });
        if (signal.aborted)
            throw cancelled;
        if (!token.refresh_token)
            throw new PublicError('Google did not grant offline access. Remove the app from Google Account connections and retry.');
        return token;
    }
    finally {
        if (server.listening)
            server.close();
        server.closeAllConnections();
    }
}
export function apiError(http, reason, analytics) {
    if (http === 401)
        return new LoginRequired('Your session has expired. Sign in again in Settings.');
    if (/quota|limit/i.test(reason) || http === 429)
        return new PublicError('YouTube request limit reached. Try again later or check your Google Cloud quota.');
    if (/accessNotConfigured|SERVICE_DISABLED/.test(reason))
        return new PublicError('Enable the ' +
            (analytics ? 'YouTube Analytics API' : 'YouTube Data API v3') +
            ' for your Google Cloud project, then refresh.');
    if (/youtubeSignupRequired|channelNotFound/.test(reason))
        return new PublicError('No channel found. Sign in with a Google account that owns a YouTube channel.');
    if (/insufficientPermissions/.test(reason))
        return new LoginRequired('Sign in again and grant both YouTube read permissions.');
    if (http === 403)
        return new PublicError('Google denied access. Check the enabled APIs, account permissions and channel ownership.');
    return new PublicError('YouTube could not return ' +
        (analytics ? 'the report' : 'channel data') +
        ' (HTTP ' +
        http +
        '). Try refreshing.');
}
