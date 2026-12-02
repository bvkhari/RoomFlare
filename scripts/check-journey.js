import { checkListingAccess, checkFilled } from '../apps/api/src/features/listings/journey.check.js';
import { checkFlareMatching } from '../apps/api/src/features/flares/journey.check.js';
import { checkMatchAndChat, checkInvite } from '../apps/api/src/features/messaging/journey.check.js';
import { checkReports } from '../apps/api/src/features/safety/journey.check.js';
import assert from 'node:assert/strict';
import { database } from '../apps/api/src/shared/database.js';
import { demoEmail, demoPassword } from './demo-accounts.js';

const base = process.env.TEST_URL || 'http://127.0.0.1:3001';
const tokens = {};
const users = {};
const created = [];
async function signIn(alias) {
    const response = await fetch(process.env.SUPABASE_URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: process.env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail(alias), password: demoPassword }),
    });
    assert.equal(response.status, 200, 'Sign in ' + alias);
    tokens[alias] = (await response.json()).access_token;
    users[alias] = (await call(alias, 'GET', '/accounts/me')).id;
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
        kind: 'room',
        title: 'QA walkthrough',
        area: 'Desa Ilmu, Kota Samarahan',
        campus: 'UNIMAS East Campus',
        transit: '5 min walk',
        rent: 260,
        room_type: 'Private room',
        available_from: new Date().toISOString().slice(0, 10),
        gender: 'any',
        facilities: 'Wi-Fi',
        lifestyle: ['Non-smoking'],
        rules: 'Quiet hours',
        published: true,
    });
    created.push(room.id);
    return room;
}
// Keep the demo students' own Room Flares as they were before the test.
const { rows: savedFlares } = await database.query('select * from roomflare.flares');
try {
    for (const alias of ['tenant', 'tenant-two', 'landlord', 'landlord-two', 'reviewer'])
        await signIn(alias);
    const room = await makeRoom();
    await checkListingAccess(call, room);
    await checkFlareMatching(call, room);
    await checkMatchAndChat(call, room, users.tenant, users.landlord);
    await checkInvite(call, await makeRoom(), users['tenant-two']);
    await checkFilled(call, room);
    await checkReports(call, room);
    console.log(
        'Passed posts, Room Flare matching, interested/accept, invites, chat, viewings, blocking, FlareBoost, filled posts and reports.',
    );
} finally {
    await database.query('delete from roomflare.listings where id=any($1::int[]) and title=$2', [
        created,
        'QA walkthrough',
    ]);
    await database.query('delete from roomflare.flares where student_id=any($1::uuid[])', [
        [users.tenant, users['tenant-two']].filter(Boolean),
    ]);
    for (const flare of savedFlares)
        await database.query(
            `insert into roomflare.flares values ($1,$2,$3,$4,$5,$6,$7,$8) on conflict (student_id) do nothing`,
            Object.values(flare),
        );
    await database.end();
}
