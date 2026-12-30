import { TrustedDeviceStatus, type DeviceId } from 'writer-sync/core';
import { releasableTombstones } from 'writer-sync/operations';
import type { LoremDB } from '@/core/database/LoremDB';
import { currentPrincipal } from '@/core/sync/metadata/writerEntityMetadata';
import { createTrustedDeviceStore } from './createTrustedDeviceStore';
import { hasAccountIdentityTable } from './accountDeviceIdentityStore';
import { disconnectPeerSession } from './disconnectPeerSession';
import {
  keepPendingHistory,
  releaseDeletions,
  vouchForSettledHistory,
} from '@/core/sync/materialisation/releaseDeletions';
import type { PeerSessionRegistry } from './peerSessionRegistry';

/**
 * Remove a device, and let go of what was only being kept for it.
 *
 * Removal is the one release valve deletion state has. A tombstone and its
 * signed delete frame are held until every trusted device has confirmed the
 * deletion, with no time backstop — a device that never returns would otherwise
 * pin them forever, and that device is exactly the one a user removes.
 *
 * Doing it here rather than in the routine compaction pass is the difference
 * between "there is nobody to wait for right now" and "there is nobody to wait
 * for". A device between pairings has not finished with them, and a peer paired
 * tomorrow could still be holding what was deleted today; a device the user has
 * removed is a relationship they have ended.
 *
 * The removal and the release are one transaction across the registry, the
 * journal, the tombstones and the inbox the release records its verdicts in. They
 * are two halves of one fact — that this device is no longer waited on — and
 * committing the first without the second would leave the deletion state pinned
 * by a device that no longer exists to release it, with nothing left that would
 * ever look again.
 *
 * The live connection goes once that has committed, and only then: a removal
 * that failed to write must leave the device connected, whereas one that
 * committed must not leave it syncing on a record that no longer trusts it.
 */
export const removeTrustedDevice = async (options: {
  db: LoremDB;
  deviceId: DeviceId;
  at?: number;
  /** Injected so a test can watch the connection go without a real peer. */
  sessions?: PeerSessionRegistry;
}): Promise<void> => {
  const { db, deviceId } = options;
  const at = options.at ?? Date.now();
  const registry = createTrustedDeviceStore(db);
  // A paired device is not the last possible reader of a cloud journal.
  // An offline account device still needs the durable deletion.
  if (hasAccountIdentityTable(db)) {
    await registry.revoke({ deviceId, at });
    disconnectPeerSession({ deviceId, registry: options.sessions });
    return;
  }
  // Read before the transaction opens: the principal is not this transaction's
  // to wait on, and the registry's own writes join it from inside.
  const principalId = await currentPrincipal();
  // Signatures cannot be checked inside the transaction, and which deletions go
  // is only known once the device is revoked in it: vouch for the history of
  // every deletion now, and let the release keep what is still unchanged.
  const vouched = await vouchForSettledHistory(db, await db.syncTombstones.toArray());

  await db.transaction(
    'rw',
    [db.trustedDevices, db.syncOperations, db.syncTombstones, db.syncInbox, db.syncPendingHistory],
    async () => {
      await registry.revoke({ deviceId, at });

      const remaining = (await registry.list(principalId))
        .filter((record) => record.status === TrustedDeviceStatus.Active)
        .map(({ deviceId: id, acknowledgedOperations }) => ({
          deviceId: id,
          acknowledgedOperations,
        }));

      const releasable = releasableTombstones(
        await db.syncTombstones.toArray(),
        remaining,
        // Nobody left to wait for, and nobody coming back: whatever was being
        // held for the device just removed is now held for no one.
        { withoutPeersIsUnanimous: true },
      );
      await releaseDeletions(db, releasable, vouched);
      await keepPendingHistory(db, vouched);
    },
  );

  disconnectPeerSession({ deviceId, registry: options.sessions });
};
