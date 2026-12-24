import { database } from './database.js';

// Remember who a sign-in token belongs to for a short time, so each request
// does not have to ask the sign-in service again.
const knownTokens = new Map();
const rememberFor = 60 * 1000;

async function userIdFor(token) {
    const known = knownTokens.get(token);
    if (known && known.until > Date.now()) return known.id;
    const result = await fetch(process.env.SUPABASE_URL + '/auth/v1/user', {
        headers: { Authorization: token, apikey: process.env.SUPABASE_ANON_KEY },
    });
    if (!result.ok) return null;
    const user = await result.json();
    if (knownTokens.size > 500) knownTokens.clear();
    knownTokens.set(token, { id: user.id, until: Date.now() + rememberFor });
    return user.id;
}

export async function signedIn(request, response, next) {
    const token = request.get('authorization');
    if (!token?.startsWith('Bearer '))
        return response.status(401).json({ error: 'Sign in to continue.' });
    const id = await userIdFor(token);
    if (!id) return response.status(401).json({ error: 'Sign in again to continue.' });
    const { rows } = await database.query('select * from roomflare.profiles where id = $1', [id]);
    if (!rows.length) return response.status(403).json({ error: 'This account has no RoomFlare profile.' });
    if (rows[0].banned)
        return response.status(403).json({ error: 'An admin has banned this account.' });
    request.user = rows[0];
    next();
}
export function requireRole(role) {
    return (request, response, next) => {
        if (request.user.role !== role)
            return response
                .status(403)
                .json({ error: 'This action needs ' + (role === 'admin' ? 'an ' : 'a ') + role + ' account.' });
        next();
    };
}
