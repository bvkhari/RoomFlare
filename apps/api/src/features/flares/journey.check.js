import assert from 'node:assert/strict';

const ids = (list) => list.map((item) => item.id);

export async function checkFlareMatching(call, room) {
    const flare = {
        max_rent: room.rent,
        area: room.campus,
        move_in: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        housemates: 'any',
        needs: ['Non-smoking'],
    };
    await call('tenant', 'PUT', '/flares', flare);
    assert.ok(ids(await call('tenant', 'GET', '/flares/matches')).includes(room.id));
    await call('tenant', 'PUT', '/flares', { ...flare, max_rent: room.rent - 1 });
    assert.ok(!ids(await call('tenant', 'GET', '/flares/matches')).includes(room.id), 'over budget');
    await call('tenant', 'PUT', '/flares', { ...flare, needs: ['Pets allowed'] });
    assert.ok(!ids(await call('tenant', 'GET', '/flares/matches')).includes(room.id), 'needs');
    await call('tenant', 'PUT', '/flares', flare);
    await call('reviewer', 'GET', '/flares', null, 403);
}
