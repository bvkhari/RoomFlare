import { createClient } from '@supabase/supabase-js';

let clientPromise;
async function connect() {
    const response = await fetch('/api/accounts/config');
    if (!response.ok) throw new Error('Account service unavailable.');
    const { url, key } = await response.json();
    return createClient(url, key, { auth: { storage: sessionStorage } });
}
export function authClient() {
    if (!clientPromise)
        clientPromise = connect().catch((error) => {
            clientPromise = undefined;
            throw error;
        });
    return clientPromise;
}
export function currentUser() {
    return JSON.parse(sessionStorage.getItem('roomflare-profile') || 'null');
}
