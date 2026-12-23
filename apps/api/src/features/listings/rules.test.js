import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanRoom, photoType } from './rules.js';
import { cleanDate, isId } from '../../shared/input.js';

const good = {
    title: ' Sunny room ',
    area: 'Desa Ilmu',
    campus: 'UNIMAS East Campus',
    transit: '5 min walk',
    room_type: 'Whole house',
    facilities: 'Wi-Fi',
    rules: 'No smoking.',
    rent: '300',
    kind: 'room',
    gender: 'any',
    available_from: '2027-01-31',
    lifestyle: ['Pets allowed', 'made up'],
};

test('a good room post is tidied', () => {
    const room = cleanRoom({ ...good, owner_id: 'someone else', hidden: false });
    assert.equal(room.title, 'Sunny room');
    assert.equal(room.rent, 300);
    assert.deepEqual(room.lifestyle, ['Pets allowed']);
    assert.ok(!('owner_id' in room) && !('hidden' in room));
});
test('a room post with a wrong value is refused', () => {
    const wrong = [
        { title: ' ' },
        { rules: 'x'.repeat(501) },
        { rent: 0 },
        { rent: 10.5 },
        { rent: '300; drop table' },
        { kind: 'housemate' },
        { gender: 'other' },
        { campus: 'Elsewhere' },
        { room_type: '<script>' },
        { available_from: '2027-02-30' },
    ];
    for (const change of wrong) assert.equal(cleanRoom({ ...good, ...change }), null, JSON.stringify(change));
    assert.equal(cleanRoom(undefined), null);
});
test('only real JPG, PNG and WebP files count as photos', () => {
    assert.equal(photoType(Buffer.from('ffd8ffe000', 'hex')), 'image/jpeg');
    assert.equal(photoType(Buffer.from('89504e470d0a1a0a00', 'hex')), 'image/png');
    assert.equal(photoType(Buffer.from('RIFF1234WEBPVP8 ')), 'image/webp');
    for (const text of ['<svg onload="alert(1)">', '<html>', 'GIF89a', '', 'RIFF1234WAVE'])
        assert.equal(photoType(Buffer.from(text)), null, text);
    assert.equal(photoType({}), null);
});
test('dates and ids are checked before the database sees them', () => {
    assert.equal(cleanDate('2028-02-29'), '2028-02-29');
    for (const date of ['2027-02-29', '2027-13-01', '+275760-09-13', 'soon', '', null])
        assert.equal(cleanDate(date), null);
    assert.ok(isId('12'));
    for (const id of ['0', '-1', '1.5', '2147483648', '1 or 1=1', undefined]) assert.ok(!isId(id));
});
