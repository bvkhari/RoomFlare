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
