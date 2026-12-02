import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from './filterRooms.js';

test('combine campus, transit, kind of post and an inclusive maximum rent', () => {
    const room = {
        campus: 'UNIMAS East Campus',
        transit: '5 min walk',
        rent: 250,
        kind: 'housemate',
    };
    assert.deepEqual(
        filterRooms([room], {
            campus: 'UNIMAS East Campus',
            transit: '5 min walk',
            budget: '250',
            kind: 'housemate',
        }),
        [room],
    );
    assert.deepEqual(filterRooms([room], { budget: '249' }), []);
    assert.deepEqual(filterRooms([room], { kind: 'sublet' }), []);
});
