import { authClient, hasSavedSignIn } from '../features/accounts/session.js';

export async function api(path, options = {}) {
    const headers = { 'Content-Type': 'application/json' };
    // Visitors who are not signed in skip loading the sign-in library, so pages load sooner.
    if (hasSavedSignIn()) {
        const client = await authClient();
        const {
            data: { session },
        } = await client.auth.getSession();
        if (session) headers.Authorization = 'Bearer ' + session.access_token;
    }
    const response = await fetch('/api' + path, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const data = await response.json();
    if (!response.ok)
        throw Object.assign(new Error(data.error || 'Request failed.'), { problems: data.problems });
    return data;
}
