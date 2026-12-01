import assert from 'node:assert/strict';

export async function checkListingAccess(call, room) {
    await call('landlord-two', 'PUT', '/listings/manage/' + room.id, room, 404);
    await call('tenant', 'PUT', '/shortlists/' + room.id);
    assert.ok((await call('tenant', 'GET', '/shortlists')).some((item) => item.id === room.id));
    await call('landlord', 'PUT', '/listings/manage/' + room.id, { ...room, published: false });
    await call('tenant', 'GET', '/listings/' + room.id, null, 404);
    await call('landlord', 'PUT', '/listings/manage/' + room.id, room);
}
