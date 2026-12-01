import { createClient } from '@supabase/supabase-js';
let client;
export async function authClient() {
    if (!client) {
        const response = await fetch('/api/accounts/config');
        if (!response.ok) throw new Error('Account service unavailable.');
        const {url, key} = await response.json();
        client = createClient(url, key);
    }
    return client;
}
export function currentUser() { return JSON.parse(sessionStorage.getItem('roomflare-profile') || 'null'); }
