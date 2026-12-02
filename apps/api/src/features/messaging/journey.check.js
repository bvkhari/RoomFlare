import assert from 'node:assert/strict';

// Interested -> accepted -> chat, viewing and blocking.
export async function checkMatchAndChat(call, room, aina, daniel) {
    const viewing = { listingId: room.id, time: new Date(Date.now() + 86400000).toISOString() };
    await call('tenant', 'POST', '/viewings', viewing, 409);
    const interest = await call('tenant', 'POST', '/matches', { listingId: room.id }, 201);
    assert.equal(interest.status, 'waiting');
    await call('tenant', 'POST', '/matches/' + interest.id + '/accept', null, 409);
    await call('tenant-two', 'POST', '/matches/' + interest.id + '/accept', null, 409);
    const match = await call('landlord', 'POST', '/matches/' + interest.id + '/accept');
    assert.equal(match.status, 'matched');
    const chat = '/messaging/' + match.conversation_id;
    await call('tenant', 'POST', chat, { message: 'May I see the room?' }, 201);
    await call('landlord', 'POST', chat, { message: 'Yes.' }, 201);
    await call('tenant-two', 'GET', chat, null, 404);
    await call('tenant-two', 'POST', chat, { message: 'Private' }, 404);
    assert.equal((await call('tenant', 'GET', chat)).messages.length, 2);

    const booked = await call('tenant', 'POST', '/viewings', viewing);
    await call('landlord-two', 'POST', '/viewings/' + booked.id + '/confirm', null, 409);
    await call('landlord', 'POST', '/viewings/' + booked.id + '/confirm');

    await call('tenant', 'PUT', '/safety/blocks/' + daniel);
    await call('landlord', 'POST', chat, { message: 'Hello?' }, 403);
    await call('tenant', 'DELETE', '/safety/blocks/' + daniel);
    await call('landlord', 'POST', chat, { message: 'Hello again.' }, 201);
}

// The poster invites a student whose Room Flare fits, and the student says yes.
export async function checkInvite(call, room, amir) {
    await call('tenant-two', 'PUT', '/flares', {
        max_rent: room.rent,
        area: '',
        move_in: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        housemates: 'any',
        needs: [],
    });
    const fits = await call('landlord', 'GET', '/listings/manage/' + room.id + '/fits');
    assert.ok(fits.some((item) => item.student_id === amir));
    await call('landlord-two', 'GET', '/listings/manage/' + room.id + '/fits', null, 404);
    await call('landlord', 'POST', '/matches/invite', { listingId: room.id, studentId: amir }, 201);
    const match = await call('tenant-two', 'POST', '/matches', { listingId: room.id });
    assert.equal(match.status, 'matched');
    assert.ok(match.conversation_id);
}
