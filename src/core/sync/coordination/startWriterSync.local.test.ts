import { afterEach, describe, expect, it, onTestFinished, vi } from 'vitest';
import { compareTimestamps } from 'writer-sync/core';
import { openOperationPayload, verifyFrameSignature } from 'writer-sync/crypto';
import { db } from '@/core/database/db';
import * as cloudClient from '@/core/cloud/cloudClient';
import { deviceIdentityStore } from '@/core/cloud/crypto/deviceIdentityStore';
import { CloudKeyMismatchError } from '@/core/cloud/crypto/errors';
import { keyMismatchState } from '@/core/cloud/crypto/keyMismatch';
import { deriveKeyRing, generateRootSecret } from '@/core/cloud/crypto/keys';
import {
  deviceKeyProvider,
  forgetDeviceKeyRing,
  invalidateCachedRing,
  saveDeviceKeyRing,
} from '@/core/cloud/crypto/keyStore';
import { updateDocBody } from '@/features/documents/repositories/docRepository';
import { sampleDoc, serializedBody } from '@/shared/testing/fixtures/fixtures';
import { createWriterSyncCoordinator } from './createWriterSyncCoordinator';
import * as livePeerSync from '@/core/sync/adapters/livePeerSync';
import { startWriterSync } from './startWriterSync';
import { writerClock } from '@/core/sync/metadata/writerLogicalClock';

const startLocal = async () => {
  const cloud = vi.spyOn(cloudClient, 'startCloudSession');
  const peers = vi.spyOn(livePeerSync, 'startLivePeerSync');
  const stop = await startWriterSync(createWriterSyncCoordinator({ providers: [] }));
  onTestFinished(stop);
  expect(cloud).not.toHaveBeenCalled();
  expect(peers).not.toHaveBeenCalled();
};

const savePairedRing = async () => {
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  await saveDeviceKeyRing({ accountId: null, pairingOnly: true, ring });
  return ring;
};

afterEach(async () => {
  keyMismatchState.set(false);
  await forgetDeviceKeyRing();
  await deviceIdentityStore.forget();
});

describe('local-only Writer startup', () => {
  it('lets a fresh profile edit a draft without creating keys or journal frames', async () => {
    await startLocal();
    await db.docs.put(sampleDoc);
    const body = serializedBody('My first draft');
    await updateDocBody(sampleDoc.id, body);

    expect(await db.docs.get(sampleDoc.id)).toMatchObject({ body });
    expect(deviceKeyProvider.current()).toBeNull();
    expect(await deviceIdentityStore.current()).toBeNull();
    expect(await db.syncOperations.count()).toBe(0);
  });

  it('restores a sealed draft and journals the next edit after the last accepted time', async () => {
    const ring = await savePairedRing();
    const previous = { millis: Date.now() + 60_000, counter: 7 };
    const original = serializedBody('Before restart');
    await db.docs.put({ ...sampleDoc, body: original, logicalUpdatedAt: previous });
    const identity = await deviceIdentityStore.current();
    if (!identity) throw new Error('Expected the original signing identity');
    invalidateCachedRing();
    db.close();
    await db.open();
    expect(await db.docs.get(sampleDoc.id)).toBeUndefined();

    await startLocal();
    expect(deviceKeyProvider.pairingOnly()).toBe(true);
    expect(await db.docs.get(sampleDoc.id)).toMatchObject({ body: original });
    expect(compareTimestamps(writerClock.now(), previous)).toBeGreaterThan(0);

    const body = serializedBody('After restart');
    await updateDocBody(sampleDoc.id, body);
    const updated = await db.docs.get(sampleDoc.id);
    if (!updated) throw new Error('Expected the edited document');
    expect(updated.body).toBe(body);
    expect(compareTimestamps(updated.logicalUpdatedAt, previous)).toBeGreaterThan(0);
    const frame = await db.syncOperations.get(updated.mutationId);
    if (!frame) throw new Error('Expected a journal frame for the edit');
    expect(frame.logicalAt).toEqual(updated.logicalUpdatedAt);
    expect(await verifyFrameSignature(identity.keys.publicKey, frame)).toBe(true);
    expect(await openOperationPayload(ring, frame, frame.payload)).toMatchObject({ body });

    invalidateCachedRing();
    expect(await db.docs.get(sampleDoc.id)).toBeUndefined();
  });

  it('blocks overwrites after detecting a different stored key', async () => {
    const original = await savePairedRing();
    await db.docs.put(sampleDoc);
    await savePairedRing();
    invalidateCachedRing();

    await startLocal();
    expect(await db.docs.get(sampleDoc.id)).toBeUndefined();
    await expect(db.docs.put({ ...sampleDoc, body: serializedBody('Replacement') }))
      .rejects.toBeInstanceOf(CloudKeyMismatchError);
    await saveDeviceKeyRing({ accountId: null, pairingOnly: true, ring: original });
    expect(await db.docs.get(sampleDoc.id)).toMatchObject({ body: sampleDoc.body });
  });
});
