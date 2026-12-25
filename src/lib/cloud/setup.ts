import { invariant } from '@/shared/utils/invariant';
import { db as appDb } from '@/core/database/db';
import type { LoremDB } from '@/core/database/LoremDB';
import { CONTENT_TABLES, CIPHER_FIELD } from './crypto/tableRules';
import {
  generateRootSecret,
  deriveKeyRing,
  calibrateIterations,
  wrapRootSecret,
  unwrapRootSecret,
  fingerprintsEqual,
  ESCROW_ID,
} from './crypto/keys';
import { toBase64 } from 'writer-sync/crypto';
import { openRow, isV2Envelope, EnvelopeIntegrityError, type RowRef } from './crypto/envelope';
import { EscrowMissingError } from './crypto/errors';
import type { CloudKeyRing } from './crypto/keys';
import { encodeRecoveryCode, decodeRecoveryCode } from './crypto/recoveryCode';
import {
  deviceKeyProvider,
  saveDeviceKeyRing,
  forgetDeviceKeyRing,
  savePendingEscrow,
  loadPendingEscrow,
  clearPendingEscrow,
} from './crypto/keyStore';
import { keyMismatchState } from './crypto/keyMismatch';
import { deviceKeyVault } from './crypto/deviceKeyVault';
import { currentPrincipal } from '@/lib/writerSyncIntegration/writerEntityMetadata';

/** The initial key epoch (the escrow row id comes from `./crypto/keys`). */
const EPOCH = 1;

type Row = Record<string, unknown>;

const pkOf = (db: LoremDB, table: string, row: Row): string =>
  String(row[db.table(table).schema.primKey.keyPath as string]);

/**
 * Best-effort synchronous read of the signed-in account's id. Reads the addon's
 * `currentUser` snapshot: the `UserLogin.userId` when logged in, else `null` (a
 * plain database, or before the addon has resolved a user). Kept local to avoid
 * importing the cloud-client facade (which re-exports this module). Key material
 * is bound to this id at creation so it can never later act for another account.
 */
const readCurrentAccountId = (db: LoremDB): string | null => {
  const user = (
    db as {
      cloud?: { currentUser?: { value?: { userId?: string; isLoggedIn?: boolean } } };
    }
  ).cloud?.currentUser?.value;
  return user?.isLoggedIn ? (user.userId ?? null) : null;
};

/**
 * Drop a residual escrow row from the local database, tolerating a plain
 * (non-cloud) database that has no `cloudCrypto` store. Only ever called while
 * the device is signed out, where such a row can only be stale local residue.
 */
const dropResidualEscrow = async (db: LoremDB): Promise<void> => {
  try {
    await db.cloudCrypto.delete(ESCROW_ID);
  } catch {
    /* non-cloud database: no cloudCrypto store to clear */
  }
};

/**
 * One-shot, idempotent re-seal of any content written while the device was
 * keyless. The middleware leaves `openCursor` unwrapped, so `filter` sees rows
 * exactly as stored: those without {@link CIPHER_FIELD} are still plaintext.
 * Re-putting them runs the middleware's seal-on-write and marks them dirty, so
 * the addon queues them for the initial push.
 */
export const sealExistingRows = async (db: LoremDB = appDb): Promise<void> => {
  for (const table of CONTENT_TABLES) {
    const store = db.table<Row>(table);
    const plaintext = await store.filter((row) => !(CIPHER_FIELD in row)).toArray();
    if (plaintext.length > 0) await store.bulkPut(plaintext);
  }
};

/**
 * Whether any synced table holds a **plaintext** (unsealed) row — writing done on
 * this device before encryption was set up. Keeps the first device on
 * passphrase-before-sign-in: it must seal that writing before it can sync, so
 * plaintext never leaves it. A clean device (no such rows) may sign in first and
 * unlock after. Reads through a cursor filter (unwrapped by the middleware) so it
 * sees rows exactly as stored at rest.
 */
export const hasPlaintextSyncedRows = async (
  db: LoremDB = appDb,
): Promise<boolean> => {
  for (const table of CONTENT_TABLES) {
    const plaintext = await db
      .table<Row>(table)
      .filter((row) => !(CIPHER_FIELD in row))
      .first();
    if (plaintext) return true;
  }
  return false;
};

/**
 * Provision cloud encryption: mint a root secret, wrap it under the passphrase
 * for escrow, derive and store the device key ring, seal existing rows, and
 * return the one-time recovery code for the UI to show once.
 *
 * The escrow is held on the device ({@link savePendingEscrow}), **not** written
 * to the synced `cloudCrypto` table. Reconciliation publishes it only once
 * sign-in proves the account has no escrow yet — so two devices can never race
 * their escrows over one row and clobber the account's key.
 */
export const createCloudEncryption = async (
  passphrase: string,
  db: LoremDB = appDb,
  resolveAccountId: (db: LoremDB) => string | null = readCurrentAccountId,
): Promise<string> => {
  // Bind the new material to the signed-in account (`null` before sign-in). Fresh
  // setup mints a brand-new master, so any escrow already in the local database is
  // protected by a *different* key. While signed out (`accountId === null`), that
  // row can only be residue from an earlier local session (a live account's escrow
  // is pulled only while signed in) — drop it, so the escrow reconciler cannot
  // later read its stale fingerprint and lock this device out with a spurious
  // mismatch. Signed in, the row is the account's real escrow: leave it for the
  // mismatch/adopt flow, never delete it here.
  const accountId = resolveAccountId(db);
  if (accountId === null) await dropResidualEscrow(db);
  const iterations = await calibrateIterations();
  if (deviceKeyProvider.pairingOnly()) {
    const ring = deviceKeyProvider.current();
    invariant(ring && deviceKeyProvider.accountId() === null, 'expected a paired device key');
    const { escrow, recoveryCode } = await deviceKeyVault.protectPairedRoot({
      principalId: await currentPrincipal(), ring, passphrase, iterations,
    });
    invariant(deviceKeyProvider.current() === ring, 'device key changed during setup');
    await savePendingEscrow({ accountId, escrow });
    await saveDeviceKeyRing({ accountId, ring });
    return recoveryCode;
  }
  const master = generateRootSecret();
  const escrow = await wrapRootSecret(master, passphrase, iterations);
  await savePendingEscrow({ accountId, escrow });
  await saveDeviceKeyRing({ accountId, ring: await deriveKeyRing(master, escrow.epoch) });
  await storeVaultRoot(master);
  await sealExistingRows(db);
  return encodeRecoveryCode(master);
};


/**
 * Retain the root secret in the device vault whenever it is legitimately in
 * memory (setup, unlock, recovery, adoption), bound to the local principal.
 * This is what lets an already-unlocked device later wrap the root for a
 * pairing peer without a passphrase — the root itself still never rests
 * unwrapped and never crosses a public API.
 */
const storeVaultRoot = async (master: Uint8Array): Promise<void> => {
  await deviceKeyVault.storeRootSecret(master, await currentPrincipal());
};

/** What {@link publishPendingEscrow} did with this device's held-back escrow. */
export type EscrowPublishResult = 'published' | 'kept-server' | 'none';

/**
 * Publish the device's held-back escrow to the synced `cloudCrypto` table —
 * **add-only**. Inside one transaction it refuses to overwrite an existing `v1`
 * row whose fingerprint differs (that is another device's account key: report
 * `'kept-server'` and leave the pending escrow in place); it publishes only into
 * an empty slot or over an identical row, then drops the local copy. `'none'`
 * when nothing is pending. This is the last line of defence against a
 * last-writer-wins clobber of the account key on the single escrow row.
 */
export const publishPendingEscrow = async (
  db: LoremDB = appDb,
  accountId: string | null = null,
): Promise<EscrowPublishResult> => {
  const pending = await loadPendingEscrow();
  if (!pending) return 'none';
  // Never publish escrow bound to a *different* account into the current one: a
  // pending copy minted for account A must not become account B's key. An unbound
  // (pre-sign-in) escrow may publish to whichever account it first signs into.
  if (pending.accountId !== null && pending.accountId !== accountId) return 'none';
  const escrow = pending.escrow;
  const result = await db.transaction('rw', db.cloudCrypto, async () => {
    const existing = await db.cloudCrypto.get(ESCROW_ID);
    if (existing && !fingerprintsEqual(existing.fingerprint, escrow.fingerprint)) {
      return 'kept-server' as const;
    }
    await db.cloudCrypto.put(escrow);
    return 'published' as const;
  });
  if (result === 'published') await clearPendingEscrow();
  return result;
};

/**
 * Unlock an already-provisioned device with the passphrase. A wrong passphrase
 * throws {@link WrongPassphraseError} before any key is saved, leaving the
 * device keyless.
 */
export const unlockCloudEncryption = async (
  passphrase: string,
  db: LoremDB = appDb,
  resolveAccountId: (db: LoremDB) => string | null = readCurrentAccountId,
): Promise<void> => {
  const escrow = await db.cloudCrypto.get(ESCROW_ID);
  // A missing escrow is a flow condition, not a bad passphrase: on a fresh device
  // the account's escrow only arrives after sign-in. Raise a distinct error so
  // the UI can say "sign in first" rather than "wrong passphrase".
  if (!escrow) throw new EscrowMissingError();
  const master = await unwrapRootSecret(escrow, passphrase);
  // Unlock always runs against a signed-in account (the escrow was pulled by that
  // sign-in), so the ring is bound to it.
  await saveDeviceKeyRing({
    accountId: resolveAccountId(db),
    ring: await deriveKeyRing(master, escrow.epoch),
  });
  await storeVaultRoot(master);
  await sealExistingRows(db);
};

/** The first stored ciphertext row, if any, for verifying a recovered key. */
const findSealedRow = async (
  db: LoremDB,
): Promise<{ ref: RowRef; row: Row } | null> => {
  for (const table of CONTENT_TABLES) {
    const row = await db.table<Row>(table).filter((r) => CIPHER_FIELD in r).first();
    if (row) return { ref: { table, primaryKey: pkOf(db, table, row) }, row };
  }
  return null;
};

/**
 * Recover on a device with no passphrase, from the printed recovery code. The
 * master re-derives the same ring; if any ciphertext already exists it is
 * test-decrypted to reject a wrong code (a bad checksum is caught earlier by
 * {@link decodeRecoveryCode}).
 */
export const recoverCloudEncryption = async (
  recoveryCode: string,
  db: LoremDB = appDb,
  resolveAccountId: (db: LoremDB) => string | null = readCurrentAccountId,
): Promise<void> => {
  const master = decodeRecoveryCode(recoveryCode);
  const escrow = await db.cloudCrypto.get(ESCROW_ID);
  const ring: CloudKeyRing = await deriveKeyRing(master, escrow?.epoch ?? EPOCH);
  // Reject a foreign code by fingerprint — this catches it even on an account with
  // no sealed rows to test-decrypt against.
  if (escrow && !fingerprintsEqual(ring.fingerprint, escrow.fingerprint)) {
    throw new EnvelopeIntegrityError();
  }
  const sealed = await findSealedRow(db);
  if (sealed) await openRow(ring, sealed.ref, sealed.row);
  await saveDeviceKeyRing({ accountId: resolveAccountId(db), ring });
  await storeVaultRoot(master);
  await sealExistingRows(db);
};

/** Forget the device's key ring and any escrow it was holding; the published
 *  escrow and other devices are untouched. */
export const forgetThisDevice = async (): Promise<void> => {
  await deviceKeyVault.forget();
  await forgetDeviceKeyRing();
  await clearPendingEscrow();
};

/**
 * Collect every synced-table row that decrypts under the *current* ring, one row
 * at a time so a single undecryptable row (sealed under a different key) is
 * skipped rather than failing the whole read. These are the rows this device
 * wrote under its own key; the ones it skips are already under the account key.
 */
const collectDecryptableRows = async (
  db: LoremDB,
): Promise<Map<string, Row[]>> => {
  const collected = new Map<string, Row[]>();
  for (const table of CONTENT_TABLES) {
    const store = db.table<Row>(table);
    const keys = await store.toCollection().primaryKeys();
    const rows: Row[] = [];
    for (const key of keys) {
      // A row sealed under the account's key reads back undefined and is skipped
      // — it is already correct once this device adopts that key below.
      const row = await store.get(key);
      if (row) rows.push(row);
    }
    collected.set(table, rows);
  }
  return collected;
};

/**
 * Resolve a key mismatch by adopting the account's existing key. Unwrap the
 * account escrow with the passphrase it was created under (a wrong one throws
 * {@link WrongPassphraseError} before anything changes), swap the device to that
 * key, and re-seal the rows this device had written under its own key so they
 * survive. The account master is then re-wrapped under the passphrase chosen at
 * this device's setup, so the user keeps a single passphrase from here on.
 */
export const adoptAccountKey = async (
  accountPassphrase: string,
  keepPassphrase: string,
  db: LoremDB = appDb,
): Promise<void> => {
  const serverEscrow = await db.cloudCrypto.get(ESCROW_ID);
  invariant(serverEscrow, 'no account escrow to adopt');
  const master = await unwrapRootSecret(serverEscrow, accountPassphrase);
  // Collect the device's own rows (readable under its current key) before the
  // swap; reads are never blocked, so this runs even while mismatched.
  const own = await collectDecryptableRows(db);
  // Adopting the account key happens while signed into that account, so the ring
  // is bound to it.
  await saveDeviceKeyRing({
    accountId: readCurrentAccountId(db),
    ring: await deriveKeyRing(master, serverEscrow.epoch),
  });
  await storeVaultRoot(master);
  // The device now holds the account key — the mismatch is resolved, so clear it
  // before re-sealing (the write lock would otherwise refuse the bulkPut).
  keyMismatchState.set(false);
  for (const [table, rows] of own) {
    if (rows.length > 0) await db.table<Row>(table).bulkPut(rows);
  }
  const iterations = await calibrateIterations();
  await db.cloudCrypto.put(
    await wrapRootSecret(master, keepPassphrase, iterations),
  );
  await clearPendingEscrow();
};

/**
 * Queue a reset for the private account. Only the journal and ciphertext chunks
 * replicate. A frame need never have opened here, and a chunk can outlive its
 * frame. Select each by the old escrow's public key id, never by read failure.
 * Keep local replay receipts and tombstones, which carry no content.
 */
const removeRetiredContent = async (db: LoremDB, keyId: string): Promise<void> => {
  const operations = await db.syncOperations.where('keyId').equals(keyId).primaryKeys();
  const chunks = await db.syncAttachmentChunks.where('keyId').equals(keyId).primaryKeys();
  await db.syncOperations.bulkDelete(operations);
  await db.syncSourceFrames.where('keyId').equals(keyId).delete();
  await db.syncAttachmentChunks.bulkDelete(chunks);
  await db.syncPendingHistory.filter((frame) => frame.keyId === keyId).delete();
  // Cursor filters see the stored envelope, as in sealExistingRows. Leave
  // plaintext, unrelated keys and unreadable or damaged local data alone.
  for (const table of CONTENT_TABLES) {
    await db.table<Row>(table).filter((row) => {
      const sealed = row[CIPHER_FIELD];
      return isV2Envelope(sealed) && sealed.keyId === keyId;
    }).delete();
  }
};

export const eraseSyncedContent = async (
  db: LoremDB = appDb,
): Promise<void> => {
  const accountId = readCurrentAccountId(db);
  const pending = await loadPendingEscrow();
  const ring = deviceKeyProvider.current();
  const usableForAccount = (bound: string | null): boolean => bound === null || bound === accountId;
  // Including the inbox marks projection cleanup as applied work, so it
  // cannot author new delete frames under the replacement key.
  const replaced = await db.transaction('rw', [
    db.cloudCrypto, db.syncOperations, db.syncAttachmentChunks, db.syncPendingHistory,
    db.syncInbox, db.syncSourceFrames, ...CONTENT_TABLES.map((table) => db.table(table)),
  ], async () => {
    const existing = await db.cloudCrypto.get(ESCROW_ID);
    if (!existing && !pending) return false;
    invariant(existing && pending && ring && keyMismatchState.current(), 'missing reset keys');
    invariant(
      accountId && usableForAccount(deviceKeyProvider.accountId()) &&
      usableForAccount(pending.accountId) &&
      fingerprintsEqual(pending.escrow.fingerprint, ring.fingerprint) &&
      !fingerprintsEqual(existing.fingerprint, ring.fingerprint),
      'invalid replacement key for this account',
    );
    await removeRetiredContent(db, toBase64(existing.fingerprint));
    invariant(
      readCurrentAccountId(db) === accountId && deviceKeyProvider.current() === ring,
      'account or device key changed during reset',
    );
    await db.cloudCrypto.put(pending.escrow);
    return true;
  });
  if (replaced) await clearPendingEscrow();
  keyMismatchState.set(false);
};
