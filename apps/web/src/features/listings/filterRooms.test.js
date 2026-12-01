import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from './filterRooms.js';

test('combine campus, transit and an inclusive maximum rent', () => {
    const room = { campus: 'Sunway', transit: 'BRT', rent: 650 };
    assert.deepEqual(filterRooms([room], { campus: 'Sunway', transit: 'BRT', budget: '650' }), [
        room,
    ]);
    assert.deepEqual(filterRooms([room], { budget: '649' }), []);
});
