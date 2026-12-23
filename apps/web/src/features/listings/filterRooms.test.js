import test from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from './filterRooms.js';

const room = {
    id: 1,
    title: 'Sunny Studio',
    area: 'Desa Ilmu',
    campus: 'UNIMAS East Campus',
    transit: '5 min walk',
    room_type: 'Studio',
    facilities: 'Wi-Fi, parking',
    rules: 'No smoking.',
    rent: 250,
    kind: 'sublet',
};

test('words, campus, type and an inclusive highest rent work together', () => {
    const all = { words: 'WI-FI sunny', campus: 'UNIMAS East Campus', type: 'Studio', budget: '250', kind: 'sublet' };
    assert.deepEqual(filterRooms([room], all), [room]);
    for (const change of [{ words: 'sunny garden' }, { budget: '249' }, { kind: 'room' }, { type: 'Shared room' }])
        assert.deepEqual(filterRooms([room], { ...all, ...change }), []);
});
test('rooms are sorted by newest or by cheapest', () => {
    const list = [room, { ...room, id: 2, rent: 400 }, { ...room, id: 3, rent: 250 }];
    const ids = (sort) => filterRooms(list, { sort }).map((item) => item.id);
    assert.deepEqual(ids('newest'), [3, 2, 1]);
    assert.deepEqual(ids('cheapest'), [3, 1, 2]);
});
