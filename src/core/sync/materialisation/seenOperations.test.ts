import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { LoremDB } from '@/core/database/LoremDB';
import { deviceIdentityStore } from '@/core/cloud/crypto/deviceIdentityStore';
import { deriveKeyRing, generateRootSecret } from '@/core/cloud/crypto/keys';
import { forgetDeviceKeyRing, saveDeviceKeyRing } from '@/core/cloud/crypto/keyStore';
import { signFrame } from 'writer-sync/crypto';
import { makePutFrame } from './writerOperationFactory';
import { asDeviceId, asOperationId, asPrincipalId } from 'writer-sync/core';
import type { EncryptedSyncFrame, SyncInboxEntry } from 'writer-sync/operations';
import { seenOperations } from './seenOperations';

let db: LoremDB;

const frameOf = async (options: { id: string; millis: number }): Promise<EncryptedSyncFrame> => {
  const ring = await deriveKeyRing(generateRootSecret(), 1);
  await saveDeviceKeyRing({ ring, accountId: null });
  const { deviceId, keys } = await deviceIdentityStore.load();
  const frame = await makePutFrame({ ring, deviceId, entityTable: 'notes', row: {
    id: `entity-${options.id}`, accessScopeId: 'scope-1',
    createdBy: asPrincipalId('me'), updatedBy: asPrincipalId('me'),
    mutationId: asOperationId(options.id), logicalUpdatedAt: { millis: options.millis, counter: 0 },
  } });
  return { ...frame, signature: await signFrame(keys.privateKey, frame) };
};

const inboxEntryOf = (options: {
  id: string;
  millis: number;
  device?: string;
}): SyncInboxEntry => ({
  operationId: asOperationId(options.id),
  accessScopeId: 'scope-1',
  deviceId: asDeviceId(options.device ?? 'device-a'),
  logicalAt: { millis: options.millis, counter: 0 },
  entityTable: 'notes',
  entityId: `entity-${options.id}`,
  result: 'applied',
  receivedAt: options.millis,
});

beforeEach(async () => {
  db = new LoremDB('seen-operations-test');
  await db.open();
});

afterEach(async () => {
  await forgetDeviceKeyRing();
  await deviceIdentityStore.forget();
  await db.delete();
});

describe('seenOperations', () => {
  it('still names an operation whose frame compaction has dropped', async () => {
    await db.syncInbox.put(inboxEntryOf({ id: 'op-compacted', millis: 100 }));

    const seen = await seenOperations(db);

    expect(seen).toEqual([
      {
        accessScopeId: 'scope-1',
        deviceId: asDeviceId('device-a'),
        operationId: asOperationId('op-compacted'),
        logicalAt: { millis: 100, counter: 0 },
      },
    ]);
  });

  it('covers a frame journalled but not yet swept into the inbox', async () => {
    await db.syncOperations.put(await frameOf({ id: 'op-unswept', millis: 200 }));

    const seen = await seenOperations(db);

    expect(seen.map((one) => String(one.operationId))).toEqual(['op-unswept']);
  });

  it('names an operation once however many records hold it', async () => {
    await db.syncOperations.put(await frameOf({ id: 'op-both', millis: 300 }));
    await db.syncInbox.put(inboxEntryOf({ id: 'op-both', millis: 300 }));

    const seen = await seenOperations(db);

    expect(seen).toMatchObject([{ deviceId: 'device-a', operationId: 'op-both' }]);
  });

  it('omits unsigned, unreadable and malformed journal rows without receipts', async () => {
    const signed = await frameOf({ id: 'wrong-key', millis: 200 });
    const unsigned = await frameOf({ id: 'unsigned', millis: 210 });
    await db.syncOperations.bulkPut([
      signed, { ...unsigned, signature: '' },
      { ...unsigned, operationId: asOperationId('corrupt'), payloadHash: 'invalid' },
    ]);
    expect(await seenOperations(db)).toEqual([]);
  });

  it('drops an inbox row that cannot order its operation', async () => {
    // A row persisted before the inbox carried ordering fields: it can protect
    // against replay but cannot stand in for its compacted frame.
    const legacy = {
      operationId: asOperationId('op-legacy'),
      accessScopeId: 'scope-1',
      entityTable: 'notes',
      entityId: 'entity-op-legacy',
      result: 'applied',
      receivedAt: 50,
    } as SyncInboxEntry;
    await db.syncInbox.put(legacy);

    expect(await seenOperations(db)).toEqual([]);
  });

  it('lets the journal still vouch for an operation whose inbox row cannot', async () => {
    const legacy = {
      operationId: asOperationId('op-legacy'),
      accessScopeId: 'scope-1',
      entityTable: 'notes',
      entityId: 'entity-op-legacy',
      result: 'applied',
      receivedAt: 50,
    } as SyncInboxEntry;
    await db.syncInbox.put(legacy);
    await db.syncOperations.put(await frameOf({ id: 'op-legacy', millis: 50 }));

    const seen = await seenOperations(db);

    expect(seen.map((one) => String(one.operationId))).toEqual(['op-legacy']);
  });
});
