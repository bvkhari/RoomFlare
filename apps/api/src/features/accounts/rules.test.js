import assert from 'node:assert/strict';
import test from 'node:test';
import { cleanSignUp, signUpProblems } from './rules.js';

const good = { name: 'Siti Aminah', email: 'siti@gmail.com', gender: 'female', password: 'Room#26' };
const wrong = (change) => Object.keys(signUpProblems(cleanSignUp({ ...good, ...change })));

test('any normal email can sign up, not only a university one', () => {
    for (const email of ['siti@gmail.com', 'SITI@Yahoo.com.my', 'landlord@company.co'])
        assert.deepEqual(wrong({ email }), []);
    for (const email of ['', 'siti', 'siti@', 'siti@gmail', 'a b@gmail.com', '<b>@gmail.com'])
        assert.deepEqual(wrong({ email }), ['email']);
});
test('a full name has letters only', () => {
    for (const name of ['siti', 'SITI', 'Siti Aminah']) assert.deepEqual(wrong({ name }), []);
    for (const name of ['', 'Siti2', 'Siti  Aminah', '<script>', "x'; drop table"])
        assert.deepEqual(wrong({ name }), ['name']);
});
test('a password has 6 to 8 characters, a capital letter, a number and a symbol', () => {
    for (const password of ['Room#2', 'Room#265']) assert.deepEqual(wrong({ password }), []);
    for (const password of ['Ro#26', 'Room#2656', 'room#26', 'Room#ab', 'Room265', 'Ro m#26', undefined])
        assert.deepEqual(wrong({ password }), ['password']);
});
test('a role that is sent with the form is ignored', () => {
    assert.equal('role' in cleanSignUp({ ...good, role: 'moderator' }), false);
});
