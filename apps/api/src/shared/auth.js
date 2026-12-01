import { database } from './database.js';

export async function signedIn(request, response, next) {
    const token = request.get('authorization');
    if (!token?.startsWith('Bearer '))
        return response.status(401).json({ error: 'Sign in to continue.' });
    const result = await fetch(process.env.SUPABASE_URL + '/auth/v1/user', {
        headers: { Authorization: token, apikey: process.env.SUPABASE_ANON_KEY },
    });
    if (!result.ok) return response.status(401).json({ error: 'Sign in again to continue.' });
    const user = await result.json();
    const { rows } = await database.query('select * from roomflare.profiles where id = $1', [
        user.id,
    ]);
    if (!rows.length) return response.status(403).json({ error: 'Choose a demo account.' });
    request.user = rows[0];
    next();
}
export function requireRole(role) {
    return (request, response, next) => {
        if (request.user.role !== role)
            return response
                .status(403)
                .json({ error: 'This action requires the ' + role + ' account.' });
        next();
    };
}
