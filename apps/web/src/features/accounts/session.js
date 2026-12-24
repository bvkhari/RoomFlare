import { api } from '../../shared/api.js';
import { signInEmail } from './signInEmail.js';
import { nextPage } from './nextPage.js';

let clientPromise;
async function connect() {
    // Load the sign-in library only when it is needed, so the first page opens faster.
    const [{ createClient }, response] = await Promise.all([
        import('@supabase/supabase-js'),
        fetch('/api/accounts/config'),
    ]);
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
// True when this browser tab holds a saved sign-in, so requests need the sign-in library.
export function hasSavedSignIn() {
    return Object.keys(sessionStorage).some((key) => key.startsWith('sb-'));
}
export function currentUser() {
    return JSON.parse(sessionStorage.getItem('roomflare-profile') || 'null');
}
// Sign in, remember the profile for this browser tab, then open the page they wanted.
export async function startSession(emailOrUsername, password) {
    const client = await authClient();
    const { error } = await client.auth.signInWithPassword({
        email: signInEmail(emailOrUsername),
        password,
    });
    if (error)
        throw new Error(
            error.code === 'invalid_credentials' ? 'Wrong email, username or password.' : error.message,
        );
    try {
        sessionStorage.setItem('roomflare-profile', JSON.stringify(await api('/accounts/me')));
    } catch (error) {
        // A banned person has the right password but cannot come in, so do not keep the sign-in.
        await client.auth.signOut({ scope: 'local' });
        throw error;
    }
    window.location.assign(nextPage(window.location.search, window.location.origin));
}
export async function endSession() {
    const client = await authClient();
    const { error } = await client.auth.signOut({ scope: 'local' });
    if (error) throw error;
    sessionStorage.removeItem('roomflare-profile');
    window.location.assign('/');
}
