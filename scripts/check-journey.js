// Walks through both parts of the site as made-up people, using the running API.
// It makes four temporary accounts and removes them, and all they made, at the end.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { database } from '../apps/api/src/shared/database.js';

const base = process.env.TEST_URL || 'http://127.0.0.1:3001';
const run = randomBytes(4).toString('hex');
const password = randomBytes(4).toString('hex');
const people = {};
const tomorrow = new Date(Date.now() + 86400000).toISOString();

async function send(who, method, path, body, type = 'application/json') {
    return fetch(base + '/api' + path, {
        method,
        headers: { 'Content-Type': type, ...(who && { Authorization: 'Bearer ' + people[who].token }) },
        body: body && (Buffer.isBuffer(body) ? body : JSON.stringify(body)),
    });
}
async function call(who, method, path, body, expected = 200) {
    const response = await send(who, method, path, body, Buffer.isBuffer(body) ? 'image/png' : undefined);
    const result = await response.json();
    assert.equal(response.status, expected, [who, method, path, result.error].join(' '));
    return result;
}
async function join(who, gender) {
    const email = 'journey-' + run + '-' + who + '@example.com';
    await call(null, 'POST', '/accounts/sign-up', { name: who + ' Journey', email, gender, password }, 201);
    const response = await fetch(process.env.SUPABASE_URL + '/auth/v1/token?grant_type=password', {
        method: 'POST',
        headers: { apikey: process.env.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    });
    assert.equal(response.status, 200, 'sign in');
    people[who] = { token: (await response.json()).access_token };
    people[who].id = (await call(who, 'GET', '/accounts/me')).id;
}
const has = (list, id) => list.some((item) => item.id === id);
const room = {
    kind: 'room',
    title: 'Journey <b>test</b>',
    area: 'Desa Ilmu, Kota Samarahan',
    campus: 'UNIMAS East Campus',
    transit: "5 min'; drop table roomflare.listings; --",
    rent: 260,
    room_type: 'Private room',
    available_from: '2027-01-31',
    gender: 'any',
    facilities: 'Wi-Fi',
    lifestyle: ['Non-smoking'],
    rules: 'Quiet hours',
};
const me = {
    as_roommate: true,
    as_tenant: false,
    intro: 'Journey test',
    max_rent: 300,
    area: '',
    move_in: '2027-01-31',
    housemates: 'any',
    habits: ['Tidy'],
};

async function checkRooms() {
    await call(null, 'POST', '/listings/manage', room, 401);
    await call('Owner', 'POST', '/listings/manage', { ...room, kind: 'housemate' }, 400);
    const { id } = await call('Owner', 'POST', '/listings/manage', room);
    const manage = '/listings/manage/' + id;
    const seen = await call(null, 'GET', '/listings/' + id);
    assert.equal(seen.transit, room.transit, 'text is stored, not run');
    assert.equal(seen.available_from, room.available_from);
    assert.equal(seen.poster, 'Owner');
    assert.ok(has(await call(null, 'GET', '/listings'), id));
    await call('Seeker', 'PUT', manage, room, 404);
    await call('Seeker', 'POST', manage + '/filled', { filled: true }, 404);

    // Photos: only real pictures, only small ones, only from the owner.
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
    await call('Seeker', 'POST', manage + '/photos', png, 404);
    await call('Owner', 'POST', manage + '/photos', Buffer.from('<svg onload="alert(1)">'), 400);
    await call('Owner', 'POST', manage + '/photos', Buffer.concat([png, Buffer.alloc(1048577)]), 413);
    const { photo } = await call('Owner', 'POST', manage + '/photos', png, 201);
    const shown = await fetch(base + photo);
    assert.equal(shown.headers.get('content-type'), 'image/png');
    assert.equal(shown.headers.get('x-content-type-options'), 'nosniff');
    assert.deepEqual(Buffer.from(await shown.arrayBuffer()), png);
    const photoId = photo.split('/').pop();
    assert.equal((await call('Seeker', 'DELETE', manage + '/photos/' + photoId)).removed, 0);
    assert.deepEqual((await call(null, 'GET', '/listings/' + id)).photos, [photo]);
    for (let extra = 0; extra < 5; extra++) await call('Owner', 'POST', manage + '/photos', png, 201);
    await call('Owner', 'POST', manage + '/photos', png, 409);
    assert.equal((await call('Owner', 'DELETE', manage + '/photos/' + photoId)).removed, 1);

    // Saving, then a message straight to the owner, then a viewing.
    await call('Seeker', 'PUT', '/shortlists/' + id);
    assert.ok(has(await call('Seeker', 'GET', '/shortlists'), id));
    const viewing = { listingId: id, time: tomorrow };
    await call('Seeker', 'POST', '/viewings', viewing, 409);
    await call('Owner', 'POST', '/messaging/rooms/' + id, { message: 'Me' }, 409);
    const first = await call('Seeker', 'POST', '/messaging/rooms/' + id, { message: 'Is it free?' }, 201);
    const again = await call('Seeker', 'POST', '/messaging/rooms/' + id, { message: 'Hello?' }, 201);
    assert.equal(again.conversation_id, first.conversation_id, 'one chat for each room');
    const chat = '/messaging/' + first.conversation_id;
    assert.ok(has(await call('Owner', 'GET', '/messaging'), first.conversation_id));
    await call('Owner', 'POST', chat, { message: 'Yes.' }, 201);
    assert.equal((await call('Seeker', 'GET', chat)).messages.length, 3);
    await call('Other', 'GET', chat, null, 404);
    await call('Other', 'POST', chat, { message: 'Hi' }, 404);
    const booked = await call('Seeker', 'POST', '/viewings', viewing);
    await call('Seeker', 'POST', '/viewings/' + booked.id + '/confirm', null, 409);
    await call('Owner', 'POST', '/viewings/' + booked.id + '/confirm');

    // Blocking closes the chat for both sides.
    await call('Owner', 'PUT', '/safety/blocks/' + people.Seeker.id);
    await call('Seeker', 'POST', chat, { message: 'Hi' }, 403);
    await call('Seeker', 'POST', '/messaging/rooms/' + id, { message: 'Hi' }, 409);
    await call('Owner', 'DELETE', '/safety/blocks/' + people.Seeker.id);
    await call('Seeker', 'POST', chat, { message: 'Hi' }, 201);

    // Taken and draft posts are not public.
    await call('Owner', 'POST', manage + '/filled', { filled: true });
    await call(null, 'GET', '/listings/' + id, null, 404);
    await call('Owner', 'POST', manage + '/filled', { filled: false });
    await call('Owner', 'PUT', manage, { ...room, published: false });
    await call(null, 'GET', '/listings/' + id, null, 404);
    await call('Owner', 'PUT', manage, room);
    return id;
}

async function checkPeople() {
    await call(null, 'PUT', '/people/mine', me, 401);
    await call('Seeker', 'PUT', '/people/mine', { ...me, as_roommate: false }, 400);
    const { id } = await call('Seeker', 'PUT', '/people/mine', me);
    assert.equal((await call('Seeker', 'PUT', '/people/mine', me)).id, id, 'one post for each person');
    const seen = (await call(null, 'GET', '/people')).find((item) => item.id === id);
    assert.equal(seen.name, 'Seeker');
    await call('Seeker', 'PUT', '/people/mine', { ...me, published: false });
    await call(null, 'GET', '/people/' + id, null, 404);
    await call('Owner', 'POST', '/requests', { personId: id, wants: 'roommate' }, 409);
    await call('Seeker', 'PUT', '/people/mine', me);

    await call('Seeker', 'POST', '/requests', { personId: id, wants: 'roommate' }, 409);
    await call('Owner', 'POST', '/requests', { personId: id, wants: 'tenant' }, 409);
    await call('Seeker', 'PUT', '/people/mine', { ...me, as_tenant: true });
    await call('Owner', 'POST', '/requests', { personId: id, wants: 'roommate' }, 201);
    const asked = await call('Owner', 'POST', '/requests', { personId: id, wants: 'tenant' }, 201);
    assert.equal(asked.wants, 'tenant', 'can change until answered');
    const no = await call('Other', 'POST', '/requests', { personId: id, wants: 'roommate' }, 201);
    const mine = (await call('Seeker', 'GET', '/requests')).find((item) => item.id === asked.id);
    assert.equal(mine.sender, 'Owner');
    assert.equal(mine.sender_rooms.length, 1);
    assert.equal(mine.conversation_id, null, 'no chat before a yes');
    for (const who of ['Owner', 'Other']) await call(who, 'POST', '/requests/' + asked.id + '/accept', null, 409);
    const { conversation_id: chatId } = await call('Seeker', 'POST', '/requests/' + asked.id + '/accept');
    await call('Seeker', 'POST', '/requests/' + asked.id + '/accept', null, 409);
    await call('Owner', 'POST', '/messaging/' + chatId, { message: 'Welcome' }, 201);
    const chat = await call('Seeker', 'GET', '/messaging/' + chatId);
    assert.equal(chat.wants, 'tenant');
    assert.equal(chat.messages[0].name, 'Owner');
    await call('Seeker', 'POST', '/requests/' + no.id + '/decline');
    await call('Other', 'POST', '/requests', { personId: id, wants: 'roommate' }, 409);
    await call('Other', 'GET', '/messaging/' + chatId, null, 404);
    return id;
}

async function checkReports(listingId, personId) {
    await call('Owner', 'POST', '/safety/reports', { listingId, reason: 'Mine' }, 404);
    await call('Other', 'GET', '/safety/reports', null, 403);
    for (const post of [{ listingId }, { personId }]) {
        const { id } = await call('Other', 'POST', '/safety/reports', { ...post, reason: 'Not real' }, 201);
        assert.ok(has(await call('Admin', 'GET', '/safety/reports'), id));
        await call('Admin', 'POST', '/safety/reports/' + id + '/hide');
    }
    await call(null, 'GET', '/listings/' + listingId, null, 404);
    await call(null, 'GET', '/people/' + personId, null, 404);
}

async function checkAdmin(listingId, personId) {
    const ban = '/admin/bans/' + people.Owner.id;
    // Members and visitors cannot do any of this.
    await call(null, 'DELETE', '/admin/rooms/' + listingId, null, 401);
    for (const [method, path] of [
        ['GET', '/admin/users'],
        ['DELETE', '/admin/rooms/' + listingId],
        ['DELETE', '/admin/people/' + personId],
        ['PUT', ban],
        ['DELETE', ban],
    ])
        await call('Other', method, path, null, 403);

    // A ban stops the account and hides its posts. Removing it brings them back.
    const { id } = await call('Owner', 'POST', '/listings/manage', room);
    const { id: about } = await call('Owner', 'PUT', '/people/mine', me);
    assert.equal((await call('Admin', 'GET', '/admin/users')).find((user) => user.id === people.Owner.id).posts, 3);
    await call('Admin', 'PUT', ban);
    await call('Owner', 'GET', '/accounts/me', null, 403);
    await call('Owner', 'POST', '/listings/manage', room, 403);
    await call(null, 'GET', '/listings/' + id, null, 404);
    await call(null, 'GET', '/people/' + about, null, 404);
    assert.ok(!has(await call(null, 'GET', '/listings'), id));
    await call('Admin', 'DELETE', ban);
    await call('Owner', 'GET', '/accounts/me');
    await call(null, 'GET', '/listings/' + id);
    await call(null, 'GET', '/people/' + about);
    await call('Admin', 'PUT', '/admin/bans/' + people.Admin.id, null, 404);

    // Deleting works on posts with photos, chats, viewings and reports too.
    for (const path of ['/admin/rooms/' + id, '/admin/rooms/' + listingId, '/admin/people/' + about, '/admin/people/' + personId]) {
        await call('Admin', 'DELETE', path);
        await call('Admin', 'DELETE', path, null, 404);
    }
    assert.equal((await call('Owner', 'GET', '/listings/manage')).length, 0);
}

try {
    await Promise.all([join('Owner', 'female'), join('Seeker', 'male'), join('Other', 'male'), join('Admin', 'female')]);
    await database.query("update roomflare.profiles set role='admin' where id=$1", [people.Admin.id]);
    const listingId = await checkRooms();
    const personId = await checkPeople();
    await checkReports(listingId, personId);
    await checkAdmin(listingId, personId);
    for (const path of ['/listings/1%20or%201=1', '/people/99999999999', '/photos/x', '/nothing'])
        await call(null, 'GET', path, null, 404);
    console.log('Passed: rooms, photos, messages, viewings, people, requests, chats, blocking, reports, deleting and banning.');
} finally {
    // Only the accounts made by this run. Their email holds this run's random code.
    const { rows } = await database.query('select id from auth.users where email like $1', [
        'journey-' + run + '-%@example.com',
    ]);
    const ids = [rows.map((row) => row.id)];
    await database.query('delete from roomflare.reports where reporter_id=any($1::uuid[])', ids);
    await database.query('delete from roomflare.blocks where blocker_id=any($1::uuid[])', ids);
    await database.query('delete from roomflare.listings where owner_id=any($1::uuid[])', ids);
    await database.query('delete from roomflare.people where owner_id=any($1::uuid[])', ids);
    await database.query('delete from roomflare.profiles where id=any($1::uuid[])', ids);
    await database.query('delete from auth.users where id=any($1::uuid[])', ids);
    await database.end();
}
