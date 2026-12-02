import assert from 'node:assert/strict';
import test from 'node:test';
import { fitsFlare, whyNot, sortMatches } from './match.js';

const aina = { gender: 'female' };
const flare = {
    max_rent: 250,
    area: 'UNIMAS East Campus',
    move_in: '2027-01-10',
    housemates: 'any',
    needs: ['Non-smoking'],
};
const room = {
    id: 1,
    rent: 250,
    campus: 'UNIMAS East Campus',
    available_from: '2027-01-01',
    gender: 'any',
    lifestyle: ['Non-smoking', 'Cooking allowed'],
};

test('a room at the budget fits, and one ringgit more does not', () => {
    assert.ok(fitsFlare(room, flare, aina));
    assert.deepEqual(whyNot({ ...room, rent: 251 }, flare, aina), ['Over your budget']);
});

test('area, move-in date, gender and living needs must all fit', () => {
    assert.ok(!fitsFlare({ ...room, campus: 'UNIMAS West Campus' }, flare, aina));
    assert.ok(fitsFlare({ ...room, campus: 'UNIMAS West Campus' }, { ...flare, area: '' }, aina));
    assert.ok(!fitsFlare({ ...room, available_from: '2027-02-01' }, flare, aina));
    assert.ok(!fitsFlare({ ...room, gender: 'male' }, flare, aina));
    assert.ok(!fitsFlare(room, { ...flare, housemates: 'female' }, aina));
    assert.ok(fitsFlare({ ...room, gender: 'female' }, { ...flare, housemates: 'female' }, aina));
    assert.ok(!fitsFlare({ ...room, lifestyle: [] }, flare, aina));
});

test('boosted posts come first, then the cheapest', () => {
    const later = new Date(Date.now() + 86400000).toISOString();
    const list = sortMatches([
        { id: 1, rent: 200 },
        { id: 2, rent: 240, boosted_until: later },
        { id: 3, rent: 150 },
    ]);
    assert.deepEqual(
        list.map((item) => item.id),
        [2, 3, 1],
    );
});
