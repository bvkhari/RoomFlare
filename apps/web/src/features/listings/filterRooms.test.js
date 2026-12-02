import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from './filterRooms.js';

test('combine campus, transit and an inclusive maximum rent', () => {
    const room = { campus: 'UNIMAS East Campus', transit: '5 min walk', rent: 250 };
    assert.deepEqual(filterRooms([room], {
        campus: 'UNIMAS East Campus',
        transit: '5 min walk',
        budget: '250',
    }), [
        room,
    ]);
    assert.deepEqual(filterRooms([room], { budget: '249' }), []);
});
