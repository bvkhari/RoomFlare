import assert from 'node:assert/strict';

export async function checkPrivateConversation(call, room) {
    const thread = await call('tenant', 'POST', '/messaging', { listingId: room.id });
    await call(
        'tenant',
        'POST',
        '/messaging/' + thread.id,
        { message: 'May I see the room?' },
        201,
    );
    await call('landlord', 'POST', '/messaging/' + thread.id, { message: 'Yes.' }, 201);
    await call('tenant-two', 'GET', '/messaging/' + thread.id, null, 404);
    await call('tenant-two', 'POST', '/messaging/' + thread.id, { message: 'Private' }, 404);
    assert.equal((await call('tenant', 'GET', '/messaging/' + thread.id)).messages.length, 2);
}
