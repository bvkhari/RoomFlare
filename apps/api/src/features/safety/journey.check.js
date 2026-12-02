import assert from 'node:assert/strict';

export async function checkReports(call, room) {
    await call('landlord', 'POST', '/safety/reports', { listingId: room.id, reason: 'Mine' }, 404);
    const report = await call(
        'tenant-two',
        'POST',
        '/safety/reports',
        { listingId: room.id, reason: 'Photos do not match the room' },
        201,
    );
    await call('tenant', 'GET', '/safety/reports', null, 403);
    assert.ok((await call('reviewer', 'GET', '/safety/reports')).some((item) => item.id === report.id));
    await call('reviewer', 'POST', '/safety/reports/' + report.id + '/hide');
    await call('tenant', 'GET', '/listings/' + room.id, null, 404);
    const mine = await call('landlord', 'GET', '/listings/manage');
    assert.equal(mine.find((item) => item.id === room.id).hidden, true);
}
