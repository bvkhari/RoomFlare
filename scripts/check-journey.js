import { checkListingAccess } from '../apps/api/src/features/listings/journey.check.js';
import { checkPrivateConversation } from '../apps/api/src/features/messaging/journey.check.js';
import { checkDeposits } from '../apps/api/src/features/bookings/journey.check.js';
import assert from 'node:assert/strict';
import { database } from '../apps/api/src/shared/database.js';
import { demoEmail, demoPassword } from './demo-accounts.js';

const base = process.env.TEST_URL || 'http://127.0.0.1:3001';
const tokens = {};
const created = [];
async function signIn(alias) {
    const response = await fetch(process.env.SUPABASE_URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: process.env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail(alias), password: demoPassword }),
    });
    assert.equal(response.status, 200, 'Sign in ' + alias);
    tokens[alias] = (await response.json()).access_token;
}
async function call(alias, method, path, body, expected = 200) {
    const response = await fetch(base + '/api' + path, {
        method,
        headers: {
            Authorization: 'Bearer ' + tokens[alias],
            'Content-Type': 'application/json',
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    assert.equal(response.status, expected, method + ' ' + path + ' ' + (result.error || ''));
    return result;
}
async function makeRoom() {
    const room = await call('landlord', 'POST', '/listings/manage', {
        title: 'QA walkthrough',
        area: 'Desa Ilmu, Kota Samarahan',
        campus: 'UNIMAS East Campus',
        transit: '5 min walk',
        rent: 260,
        room_type: 'Private room',
        rules: 'Quiet hours',
        published: true,
    });
    created.push(room.id);
    return room;
}
async function completeViewing(id) {
    const time = new Date(Date.now() + 86400000).toISOString();
    const viewing = await call('tenant', 'POST', '/viewings', { listingId: id, time });
    await call('landlord-two', 'POST', '/viewings/' + viewing.id + '/confirm', null, 409);
    await call('landlord', 'POST', '/viewings/' + viewing.id + '/confirm');
    await call('reviewer', 'POST', '/viewings/' + viewing.id + '/complete');
}
try {
    for (const alias of ['tenant', 'tenant-two', 'landlord', 'landlord-two', 'reviewer'])
        await signIn(alias);
    const room = await makeRoom();
    await checkListingAccess(call, room);
    await checkPrivateConversation(call, room);
    await checkDeposits(call, room, makeRoom, completeViewing);
    console.log(
        'Passed listing ownership, shortlist, private messaging, viewings, duplicate deposits, release and refund.',
    );
} finally {
    await database.query('delete from roomflare.listings where id=any($1::int[]) and title=$2', [
        created,
        'QA walkthrough',
    ]);
    await database.end();
}
