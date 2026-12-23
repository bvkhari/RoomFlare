import assert from 'node:assert/strict';
import test from 'node:test';
import { signInEmail } from './signInEmail.js';

test('a sample profile signs in with a username', () => {
    for (const typed of ['aina', ' Aina ', 'AINA']) assert.equal(signInEmail(typed), 'aina@example.com');
});
test('a member still signs in with their own email', () => {
    assert.equal(signInEmail(' Siti@Gmail.com '), 'siti@gmail.com');
});
