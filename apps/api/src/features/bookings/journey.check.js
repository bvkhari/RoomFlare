import assert from 'node:assert/strict';

export async function checkDeposits(call, room, makeRoom, completeViewing) {
    const hold = '/bookings/listing/' + room.id;
    await call('tenant', 'POST', hold, null, 409);
    await completeViewing(room.id);
    await call('tenant-two', 'POST', hold, null, 409);
    const [first, second] = await Promise.all([
        call('tenant', 'POST', hold),
        call('tenant', 'POST', hold),
    ]);
    assert.equal(first.id, second.id);
    await call('tenant-two', 'POST', '/bookings/' + first.id + '/release', null, 409);
    assert.equal(
        (await call('tenant', 'POST', '/bookings/' + first.id + '/release')).status,
        'released',
    );
    const other = await makeRoom();
    await completeViewing(other.id);
    const booking = await call('tenant', 'POST', '/bookings/listing/' + other.id);
    await call('tenant', 'POST', '/bookings/' + booking.id + '/dispute');
    assert.equal(
        (await call('reviewer', 'POST', '/bookings/' + booking.id + '/refund')).status,
        'refunded',
    );
    await call('tenant', 'POST', '/bookings/' + booking.id + '/release', null, 409);
}
