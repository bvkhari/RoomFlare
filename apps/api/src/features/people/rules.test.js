import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanPerson } from './rules.js';

const good = {
    as_roommate: true,
    as_tenant: false,
    intro: ' I am tidy. ',
    max_rent: 300,
    area: '',
    move_in: '2027-01-10',
    housemates: 'any',
    habits: ['Tidy', 'made up'],
};

test('a person can be a roommate, a tenant or both, but not neither', () => {
    assert.ok(cleanPerson(good));
    assert.ok(cleanPerson({ ...good, as_roommate: false, as_tenant: true }));
    assert.ok(cleanPerson({ ...good, as_tenant: true }));
    assert.equal(cleanPerson({ ...good, as_roommate: false }), null);
});
test('a post about yourself is tidied and checked', () => {
    const person = cleanPerson({ ...good, owner_id: 'someone else' });
    assert.equal(person.intro, 'I am tidy.');
    assert.deepEqual(person.habits, ['Tidy']);
    assert.ok(!('owner_id' in person));
    for (const change of [{ intro: '' }, { max_rent: -1 }, { area: 'Mars' }, { move_in: 'soon' }, { housemates: 'x' }])
        assert.equal(cleanPerson({ ...good, ...change }), null, JSON.stringify(change));
});
