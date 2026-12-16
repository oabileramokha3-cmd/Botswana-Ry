import assert from 'node:assert/strict';
import test from 'node:test';
import {
  USER_ACTIVE_THRESHOLD_MS,
  computeUserActivityStatus,
  formatDuration,
} from './activity.ts';

test('formatDuration renders human-friendly seconds, minutes, hours, and days', () => {
  assert.equal(formatDuration(500), '1s');
  assert.equal(formatDuration(45_000), '45s');
  assert.equal(formatDuration(5 * 60_000), '5m');
  assert.equal(formatDuration(2 * 3_600_000 + 15 * 60_000), '2h 15m');
  assert.equal(formatDuration(3 * 3_600_000), '3h');
  assert.equal(formatDuration(26 * 3_600_000), '1d 2h');
});

test('computeUserActivityStatus distinguishes never, active, idle-inactive, and logged-out states', () => {
  const baseMs = Date.parse('2026-12-16T10:00:00.000Z');

  // Never signed in
  const never = computeUserActivityStatus({}, baseMs);
  assert.equal(never.state, 'never');
  assert.equal(never.label, 'Never signed in');

  // Active for 42 minutes (heartbeat 20s ago)
  const active = computeUserActivityStatus(
    {
      sessionStartedAt: new Date(baseMs - 42 * 60_000).toISOString(),
      lastLoginAt: new Date(baseMs - 42 * 60_000).toISOString(),
      lastActiveAt: new Date(baseMs - 20_000).toISOString(),
    },
    baseMs
  );
  assert.equal(active.state, 'active');
  assert.equal(active.label, 'Active Now');
  assert.equal(active.durationLabel, 'Active for 42m');

  // Timed out / inactive for 15 minutes
  const timedOut = computeUserActivityStatus(
    {
      sessionStartedAt: new Date(baseMs - 90 * 60_000).toISOString(),
      lastLoginAt: new Date(baseMs - 90 * 60_000).toISOString(),
      lastActiveAt: new Date(baseMs - 15 * 60_000).toISOString(),
    },
    baseMs,
    USER_ACTIVE_THRESHOLD_MS
  );
  assert.equal(timedOut.state, 'inactive');
  assert.equal(timedOut.label, 'Inactive');
  assert.equal(timedOut.durationLabel, 'Inactive for 15m');

  // Explicitly logged out 8 minutes ago even if lastActiveAt was right before logout
  const loggedOut = computeUserActivityStatus(
    {
      sessionStartedAt: new Date(baseMs - 40 * 60_000).toISOString(),
      lastLoginAt: new Date(baseMs - 40 * 60_000).toISOString(),
      lastActiveAt: new Date(baseMs - 9 * 60_000).toISOString(),
      loggedOutAt: new Date(baseMs - 8 * 60_000).toISOString(),
    },
    baseMs
  );
  assert.equal(loggedOut.state, 'inactive');
  assert.equal(loggedOut.label, 'Inactive (Signed out)');
  assert.equal(loggedOut.durationLabel, 'Inactive for 8m');
});
