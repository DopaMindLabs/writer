import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('@/core/database/seed', () => ({ resetAndReseed: vi.fn(async () => {}) }));

const { applyDevBootParams } = await import('./applyDevBootParams');
const { resetAndReseed } = await import('@/core/database/seed');
const { keyMismatchState } = await import('@/core/cloud/crypto/keyMismatchState');
const { keylessLockState } = await import('@/core/cloud/crypto/keylessLockState');
const { pwaUpdateState } = await import('@/core/pwa/pwaUpdateState');

describe('applyDevBootParams', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    vi.mocked(resetAndReseed).mockClear();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    keyMismatchState.set(false);
    keylessLockState.set(false);
    pwaUpdateState.set(false);
  });

  it('strips the reseed param but preserves the hash route', async () => {
    window.history.replaceState({}, '', '/?reseed=1#/settings?tab=account');
    await applyDevBootParams();
    expect(resetAndReseed).toHaveBeenCalledTimes(1);
    expect(window.location.search).not.toContain('reseed');
    expect(window.location.hash).toBe('#/settings?tab=account');
  });

  it('preserves the hash while stripping a cloud-mismatch param', async () => {
    window.history.replaceState({}, '', '/?cloud-mismatch=1#/space/s1/write');
    await applyDevBootParams();
    expect(window.location.search).not.toContain('cloud-mismatch');
    expect(window.location.hash).toBe('#/space/s1/write');
    expect(keyMismatchState.current()).toBe(true);
  });

  it('preserves the hash while stripping a cloud-keyless param', async () => {
    window.history.replaceState({}, '', '/?cloud-keyless=1#/help');
    await applyDevBootParams();
    expect(window.location.search).not.toContain('cloud-keyless');
    expect(window.location.hash).toBe('#/help');
    expect(keylessLockState.current()).toBe(true);
  });

  it('forces the update banner via pwa-update and preserves the hash', async () => {
    window.history.replaceState({}, '', '/?pwa-update=1#/help');
    await applyDevBootParams();
    expect(window.location.search).not.toContain('pwa-update');
    expect(window.location.hash).toBe('#/help');
    expect(pwaUpdateState.current()).toBe(true);
  });

  it('is a no-op outside dev/e2e builds', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('VITE_E2E', '');
    window.history.replaceState({}, '', '/?reseed=1#/settings');
    await applyDevBootParams();
    expect(resetAndReseed).not.toHaveBeenCalled();
    // The hash route is untouched.
    expect(window.location.hash).toBe('#/settings');
  });
});
