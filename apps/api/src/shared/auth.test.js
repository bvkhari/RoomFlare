import assert from 'node:assert/strict';
import test from 'node:test';

// These middleware checks never connect to a database.
process.env.DATABASE_URL ||= 'postgresql://localhost/roomflare_test';
const { signedIn, requireRole } = await import('./auth.js');

function response() {
    return {
        status(code) {
            this.code = code;
            return this;
        },
        json(body) {
            this.body = body;
        },
    };
}
test('a missing session cannot access a private route', async () => {
    const reply = response();
    await signedIn({ get: () => undefined }, reply, () => assert.fail('accepted missing session'));
    assert.equal(reply.code, 401);
});
test('only the reviewer can perform a reviewer action', () => {
    const reply = response();
    const check = requireRole('reviewer');
    check({ user: { role: 'tenant' } }, reply, () => assert.fail('accepted tenant'));
    assert.equal(reply.code, 403);
    let accepted = false;
    check({ user: { role: 'reviewer' } }, response(), () => {
        accepted = true;
    });
    assert.ok(accepted);
});
