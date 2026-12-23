import test from 'node:test';
import assert from 'node:assert/strict';
import { filterPeople } from './filterPeople.js';

const mei = {
    name: 'Mei',
    intro: 'First-year student.',
    habits: ['Tidy'],
    as_roommate: true,
    as_tenant: false,
    area: 'UNIMAS West Campus',
    gender: 'female',
    max_rent: 280,
};
const found = (filters, person = mei) => filterPeople([person], filters).length === 1;

test('people are filtered by what they want to be, area, gender, budget and words', () => {
    assert.ok(found({ words: 'tidy STUDENT', wants: 'roommate', area: 'UNIMAS West Campus', gender: 'female', budget: '280' }));
    for (const filters of [{ wants: 'tenant' }, { area: 'UNIMAS East Campus' }, { gender: 'male' }, { budget: '281' }, { words: 'chef' }])
        assert.ok(!found(filters), JSON.stringify(filters));
    assert.ok(found({ area: 'UNIMAS East Campus' }, { ...mei, area: '' }), 'anywhere fits every area');
});
