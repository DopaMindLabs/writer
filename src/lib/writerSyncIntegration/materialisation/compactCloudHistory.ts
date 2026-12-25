import type { LoremDB } from '@/core/database/LoremDB';
import { keyIdOf } from '@/lib/cloud/crypto/envelope';
import { deviceKeyProvider } from '@/lib/cloud/crypto/keyStore';
import type { OperationId } from 'writer-sync/core';
import { canonicalJson, verifyFrameSignature } from 'writer-sync/crypto';
import { compareOperations, type EncryptedSyncFrame } from 'writer-sync/operations';
import { createAccountDeviceIdentityStore } from '@/lib/writerSyncIntegration/accountDeviceIdentityStore';
import { admittedFrame, readableFrames, recordsFrame } from './frameAdmission';
import { openJournalledPut } from './journalledRow';
import type { FrameVerifier } from './writerFrameVerifier';

/** Each cloud scope must be recoverable independently, including while a
 * device holds data for two different keys during account recovery. */
const historyKey = (frame: EncryptedSyncFrame): string => JSON.stringify([
  frame.accessScopeId, frame.keyId, frame.entityTable, frame.entityId,
]);

const usableReplacement = async (
  db: LoremDB, candidate: EncryptedSyncFrame, verifySignature: FrameVerifier,
): Promise<boolean> => {
  const ring = deviceKeyProvider.keyFor({
    accessScopeId: candidate.accessScopeId, table: candidate.entityTable,
    primaryKey: candidate.entityId, operation: 'read',
  });
  if (!ring || keyIdOf(ring) !== candidate.keyId) return false;
  const frame = await admittedFrame({ db, candidate, verifySignature });
  if (!frame) return false;
  try {
    if (frame.kind === 'put') await openJournalledPut(ring, frame);
    return true;
  } catch {
    // Defer cleanup when locked, or if the provider's copy is unreadable.
    return false;
  }
};

const recordedHistory = async (
  db: LoremDB, frames: readonly EncryptedSyncFrame[], eligible: ReadonlySet<OperationId>,
) => {
  const receipts = await db.syncInbox.bulkGet(frames.map((frame) => String(frame.operationId)));
  const latest = new Map<string, EncryptedSyncFrame>();
  const older: EncryptedSyncFrame[] = [];
  for (const [index, frame] of frames.entries()) {
    const receipt = receipts[index];
    if (!receipt || !recordsFrame(receipt, frame)) continue;
    if (eligible.has(frame.operationId)) older.push(frame);
    if (receipt.result !== 'applied') continue;
    const key = historyKey(frame);
    const previous = latest.get(key);
    if (!previous || compareOperations(frame, previous) > 0) latest.set(key, frame);
  }

  return { latest, older };
};

/** A fresh device has no pairing records or local signing identity to rely on. */
const accountVerifier = (db: LoremDB): FrameVerifier => {
  const account = createAccountDeviceIdentityStore(db);
  const keys = new Map<string, CryptoKey | null>();
  return async (frame) => {
    const id = frame.deviceId;
    if (!keys.has(id)) keys.set(id, (await account.find(id))?.publicKey ?? null);
    const key = keys.get(id);
    return key ? verifyFrameSignature(key, frame) : false;
  };
};

/**
 * Cloud replicates journal deletes too. A peer acknowledgement or the age of
 * an operation cannot establish that a new cloud profile can reconstruct it.
 * Only remove an older accepted entry behind a verified, applied successor.
 * Unprocessed entries, including ones waiting for an author or key, survive.
 */
export const compactCloudHistory = async (
  db: LoremDB, frames: readonly EncryptedSyncFrame[], candidates: readonly OperationId[],
): Promise<number> => {
  if (candidates.length === 0) return 0;
  const { latest, older } = await recordedHistory(db, frames, new Set(candidates));
  // Verify a replacement once, outside IndexedDB. A key, identity or
  // provider row that has not arrived yet simply postpones compaction.
  const verifySignature = accountVerifier(db);
  const verified = new Map<string, boolean>();
  const plan = new Map<EncryptedSyncFrame, EncryptedSyncFrame>();
  for (const frame of older) {
    const key = historyKey(frame);
    const replacement = latest.get(key);
    if (!replacement || compareOperations(replacement, frame) <= 0) continue;
    if (!verified.has(key)) verified.set(key, await usableReplacement(db, replacement, verifySignature));
    if (verified.get(key)) plan.set(frame, replacement);
  }
  if (plan.size === 0) return 0;

  // A concurrent cloud delivery may have removed or changed either frame
  // while signatures were checked. Compare both again in the deletion transaction.
  const expected = new Map([...new Set([...plan.keys(), ...plan.values()])]
    .map((frame) => [frame.operationId, canonicalJson(frame)]));
  return db.transaction('rw', db.syncOperations, async () => {
    const current = readableFrames(await db.syncOperations.bulkGet([...expected.keys()]));
    const unchanged = new Set(current
      .filter((frame) => canonicalJson(frame) === expected.get(frame.operationId))
      .map((frame) => frame.operationId));
    const drop = [...plan]
      .filter(([old, newer]) => unchanged.has(old.operationId) && unchanged.has(newer.operationId))
      .map(([frame]) => String(frame.operationId));
    await db.syncOperations.bulkDelete(drop);
    return drop.length;
  });
};
