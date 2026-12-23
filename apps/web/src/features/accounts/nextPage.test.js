import assert from 'node:assert/strict';
import test from 'node:test';
import { nextPage } from './nextPage.js';

const site = 'https://roomflare.example';
const open = (next) => nextPage('?next=' + encodeURIComponent(next), site);

test('signing in goes back to the page the person wanted', () => {
    assert.equal(open('/people/3'), site + '/people/3');
    assert.equal(nextPage('', site), site + '/');
});
test('a link to another website is ignored', () => {
    for (const bad of ['https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'javascript:alert(1)', 'http://['])
        assert.equal(open(bad), site + '/', bad);
    assert.ok(open('/.//evil.example').startsWith(site + '/'));
});
