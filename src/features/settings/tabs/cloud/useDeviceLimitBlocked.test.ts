import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import Dexie, { type Table } from 'dexie';
import { db } from '@/core/database/db';
import { deviceLimitState } from '@/core/cloud/deviceLimitState';
import {
  DEVICE_STALE_AFTER_MS,
  type DeviceRecord,
} from '@/core/cloud/devicePolicy';
import { useDeviceLimitBlocked } from './useDeviceLimitBlocked';
import { KeyEscrowPresence } from 'writer-sync/core';

/** The slice of `db.cloud` the blocked computation reads. */
interface FakeCloud {
  currentUser: { value: { isLoggedIn: boolean } };
  persistedSyncState: {
    value: { initiallySynced: boolean; clientIdentity?: string };
  };
}

let registryDb: Dexie;

const registry = (): Table<DeviceRecord, string> =>
  registryDb.table<DeviceRecord, string>('cloudDevices');

const withCloud = (clientIdentity?: string): void => {
  const cloud: FakeCloud = {
    currentUser: { value: { isLoggedIn: true } },
    persistedSyncState: { value: { initiallySynced: true, clientIdentity } },
  };
  (db as unknown as { cloud?: FakeCloud }).cloud = cloud;
};

/** Rows seen just now — the ordinary case: every one of them occupies a slot. */
const seedDevices = async (ids: string[]): Promise<void> => {
  const now = Date.now();
  await registry().bulkPut(ids.map((id) => ({ id, joinedAt: now, lastSeenAt: now })));
};

/** A row quiet for longer than the idle window: its slot is reclaimable. */
const staleRow = (id: string): DeviceRecord => ({
  id,
  joinedAt: Date.now() - DEVICE_STALE_AFTER_MS - 2,
  lastSeenAt: Date.now() - DEVICE_STALE_AFTER_MS - 1,
});

const liveRow = (id: string): DeviceRecord => ({
  id,
  joinedAt: Date.now(),
  lastSeenAt: Date.now(),
});

beforeEach(async () => {
  // A real cloudDevices table so the hook's liveQuery observes actual rows (the
  // app db is plain in tests and has no such store).
  registryDb = new Dexie('device-slots-test');
  registryDb.version(1).stores({ cloudDevices: 'id' });
  await registryDb.open();
  (db as { cloudDevices?: Table<DeviceRecord, string> }).cloudDevices = registry();
});

afterEach(async () => {
  act(() => { deviceLimitState.set(false); });
  delete (db as { cloud?: FakeCloud }).cloud;
  delete (db as { cloudDevices?: Table<DeviceRecord, string> }).cloudDevices;
  await registryDb.delete();
});

describe('useDeviceLimitBlocked', () => {
  it('blocks an extra device in a full registry only while signed in and keyless', async () => {
    withCloud('me');
    await seedDevices(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
    const { result, rerender } = renderHook(
      (keyless: boolean) => useDeviceLimitBlocked(keyless, KeyEscrowPresence.Present),
      { initialProps: true },
    );
    await waitFor(() => expect(result.current).toBe(true));

    rerender(false);
    await waitFor(() => expect(result.current).toBe(false));
  });

  it('is forced on by the dev/e2e affordance', () => {
    deviceLimitState.set(true);
    const { result } = renderHook(() => useDeviceLimitBlocked(false, KeyEscrowPresence.Unknown));
    expect(result.current).toBe(true);
  });

  // Start blocked so the hook's initial false value cannot satisfy the assertion.
  it.each([
    {
      reason: 'this device is registered',
      update: () => registry().put(liveRow('me')),
    },
    {
      reason: 'a peer leaves',
      update: () => registry().delete('d'),
    },
    {
      reason: 'a peer goes stale',
      update: () => registry().put(staleRow('d')),
    },
    {
      reason: 'a peer is revoked',
      update: () => registry().put({ ...liveRow('d'), revokedAt: Date.now() }),
    },
  ])('stops blocking when $reason', async ({ update }) => {
    withCloud('me');
    await seedDevices(['a', 'b', 'c', 'd']);
    const { result } = renderHook(() => useDeviceLimitBlocked(true, KeyEscrowPresence.Present));
    await waitFor(() => expect(result.current).toBe(true));

    await act(async () => { await update(); });
    await waitFor(() => expect(result.current).toBe(false));
  });
});
