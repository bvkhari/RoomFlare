import { authClient } from '../features/accounts/session.js';

export async function api(path, options = {}) {
    const client = await authClient();
    const {
        data: { session },
    } = await client.auth.getSession();
    const headers = { 'Content-Type': 'application/json' };
    if (session) headers.Authorization = 'Bearer ' + session.access_token;
    const response = await fetch('/api' + path, {
        method: options.method || 'GET',
        headers,
        body: options.body ? JSON.stringify(options.body) : undefined,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    return data;
}
