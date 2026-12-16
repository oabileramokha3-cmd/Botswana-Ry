import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LoginRateLimiter,
  constantTimeMatch,
  createSessionToken,
  hashPassword,
  isAdminRole,
  validatePasswordStrength,
  validateUsername,
  verifyPassword,
  verifySessionToken,
} from './auth.ts';

test('scrypt password hashing uses unique salts and verifies accurately', async () => {
  const hash1 = await hashPassword('TractorBotswana2026!');
  const hash2 = await hashPassword('TractorBotswana2026!');
  assert.notEqual(hash1, hash2);
  assert.equal(await verifyPassword('TractorBotswana2026!', hash1), true);
  assert.equal(await verifyPassword('WrongPassword123', hash1), false);
});

test('username, role, and password validators enforce safe dealership policies', () => {
  assert.equal(validateUsername('ryagri.admin').valid, true);
  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('bad user!').valid, false);

  assert.equal(isAdminRole('admin'), true);
  assert.equal(isAdminRole('owner'), true);
  assert.equal(isAdminRole('staff'), false);

  assert.equal(validatePasswordStrength('StrongPass1!').valid, true);
  assert.equal(validatePasswordStrength('short1!').valid, false);
  assert.equal(validatePasswordStrength('onlyletters').valid, false);
});

test('HMAC-SHA256 session tokens verify cleanly and reject tampering or expiration', () => {
  const secret = 'test-session-secret-key';
  const token = createSessionToken(
    { id: 'u1', username: 'admin', role: 'admin' },
    secret,
    60_000
  );
  const decoded = verifySessionToken(token, secret);
  assert.ok(decoded);
  assert.equal(decoded.sub, 'u1');
  assert.equal(decoded.role, 'admin');

  const legacyToken = createSessionToken(
    { id: 'u-legacy', username: 'legacy.admin', role: 'owner' },
    secret,
    60_000
  );
  const decodedLegacy = verifySessionToken(legacyToken, secret);
  assert.ok(decodedLegacy);
  assert.equal(decodedLegacy.role, 'owner');

  const tampered = `${token.slice(0, -4)}xxxx`;
  assert.equal(verifySessionToken(tampered, secret), null);

  const expiredToken = createSessionToken(
    { id: 'u1', username: 'admin', role: 'admin' },
    secret,
    -1000
  );
  assert.equal(verifySessionToken(expiredToken, secret), null);
});

test('LoginRateLimiter locks out repeated failures and resets on success', () => {
  const limiter = new LoginRateLimiter(3, 60_000);
  const key = '127.0.0.1:owner';
  assert.equal(limiter.check(key, 1000).allowed, true);
  limiter.recordFailure(key, 1000);
  limiter.recordFailure(key, 1100);
  limiter.recordFailure(key, 1200);
  const blocked = limiter.check(key, 1300);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSec >= 1);

  limiter.reset(key);
  assert.equal(limiter.check(key, 1400).allowed, true);
  assert.equal(constantTimeMatch('alpha', 'alpha'), true);
  assert.equal(constantTimeMatch('alpha', 'beta'), false);
});
