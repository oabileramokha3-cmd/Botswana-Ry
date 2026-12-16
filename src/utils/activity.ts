import type { PortalUserPublic } from '../types/index.ts';

export const USER_ACTIVE_THRESHOLD_MS = 2 * 60 * 1000;

export interface UserActivityStatus {
  state: 'active' | 'inactive' | 'never';
  label: string;
  durationLabel: string;
  durationMs: number;
  lastSeenIso?: string;
}

export function formatDuration(ms: number): string {
  const safeMs = Math.max(0, Math.floor(ms));
  const totalSeconds = Math.floor(safeMs / 1000);
  if (totalSeconds < 60) {
    return `${Math.max(1, totalSeconds)}s`;
  }
  const totalMinutes = Math.floor(totalSeconds / 60);
  if (totalMinutes < 60) {
    return `${totalMinutes}m`;
  }
  const totalHours = Math.floor(totalMinutes / 60);
  const remMinutes = totalMinutes % 60;
  if (totalHours < 24) {
    return remMinutes > 0 ? `${totalHours}h ${remMinutes}m` : `${totalHours}h`;
  }
  const days = Math.floor(totalHours / 24);
  const remHours = totalHours % 24;
  return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

export function computeUserActivityStatus(
  user: Pick<
    PortalUserPublic,
    'lastLoginAt' | 'sessionStartedAt' | 'lastActiveAt' | 'loggedOutAt'
  >,
  nowMs: number = Date.now(),
  thresholdMs: number = USER_ACTIVE_THRESHOLD_MS
): UserActivityStatus {
  const lastActiveMs = user.lastActiveAt ? Date.parse(user.lastActiveAt) : Number.NaN;
  const lastLoginMs = user.lastLoginAt ? Date.parse(user.lastLoginAt) : Number.NaN;
  const sessionStartMs = user.sessionStartedAt
    ? Date.parse(user.sessionStartedAt)
    : lastLoginMs;
  const loggedOutMs = user.loggedOutAt ? Date.parse(user.loggedOutAt) : Number.NaN;

  const hasEverSignedIn = Number.isFinite(lastActiveMs) || Number.isFinite(lastLoginMs);
  if (!hasEverSignedIn) {
    return {
      state: 'never',
      label: 'Never signed in',
      durationLabel: 'Not yet signed in',
      durationMs: 0,
    };
  }

  const effectiveLastSeenMs = Number.isFinite(lastActiveMs) ? lastActiveMs : lastLoginMs;
  const explicitlyLoggedOut =
    Number.isFinite(loggedOutMs) && loggedOutMs >= effectiveLastSeenMs;

  if (!explicitlyLoggedOut && nowMs - effectiveLastSeenMs <= thresholdMs) {
    const startedMs = Number.isFinite(sessionStartMs)
      ? Math.min(sessionStartMs, effectiveLastSeenMs)
      : effectiveLastSeenMs;
    const activeMs = Math.max(1000, nowMs - startedMs);
    return {
      state: 'active',
      label: 'Active Now',
      durationLabel: `Active for ${formatDuration(activeMs)}`,
      durationMs: activeMs,
      lastSeenIso: new Date(effectiveLastSeenMs).toISOString(),
    };
  }

  const offlineSinceMs = explicitlyLoggedOut ? loggedOutMs : effectiveLastSeenMs;
  const inactiveMs = Math.max(1000, nowMs - offlineSinceMs);
  return {
    state: 'inactive',
    label: explicitlyLoggedOut ? 'Inactive (Signed out)' : 'Inactive',
    durationLabel: `Inactive for ${formatDuration(inactiveMs)}`,
    durationMs: inactiveMs,
    lastSeenIso: new Date(offlineSinceMs).toISOString(),
  };
}
