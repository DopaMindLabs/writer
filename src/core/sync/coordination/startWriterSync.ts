import type { SyncCoordinator } from 'writer-sync/core';
import { db } from '@/core/database/db';
import { appLogger } from '@/core/logging/appLogger';
import { createWriterSyncCoordinator } from './createWriterSyncCoordinator';
import { P2P_PROVIDER_ID } from './writerSyncConfiguration';
import { startFrameIngestion } from '@/core/sync/materialisation/frameIngestion';
import { startLivePeerSync } from '@/core/sync/adapters/startLivePeerSync';
import { writerJournalIdentity } from '@/core/sync/materialisation/writerJournalDeps';
import { compactJournal } from '@/core/sync/materialisation/compactJournal';
import { restoreWriterClock } from '@/core/sync/metadata/writerLogicalClock';
import { hydrateDeviceKeys } from '@/core/sync/adapters/hydrateDeviceKeys';

/**
 * Start durable, session-level sync for every provider that offers it, and return
 * a single teardown for all of them. Providers with only a realtime capability (a
 * peer transport) are not started here — those transports are per-scope /
 * per-document, created on demand, not at boot.
 *
 * Frame ingestion starts alongside the application's default durable provider:
 * frames it replicates into the journal are materialised through the shared
 * inbox path after every settled round.
 *
 * Providers start in sequence so a failure can be unwound deterministically: if
 * one fails to start, every provider already started is torn down before the
 * failure propagates, so boot never comes up half-synced.
 */
export const startWriterSync = async (
  coordinator: SyncCoordinator = createWriterSyncCoordinator(),
): Promise<() => void> => {
  const stops: (() => void)[] = [];
  const teardown = () => {
    // Unwind in reverse so teardown mirrors start order.
    for (const stop of [...stops].reverse()) stop();
  };
  try {
    // Before anything reads or writes a sealed row. A device is keyed by
    // minting a root secret or by being handed one over a pairing, and boot
    // must restore either — a provider's session start cannot, because a
    // pairing-only device configures no durable provider to run one.
    await hydrateDeviceKeys();
    await restoreWriterClock(db);
    for (const provider of coordinator.providersWith('durableSync')) {
      stops.push(await provider.durableSync.start());
    }
    const durable = coordinator.defaultProvider()?.durableSync;
    if (durable) {
      stops.push(startFrameIngestion({ db, syncComplete: durable.syncComplete }));
    }
    if (coordinator.capability(P2P_PROVIDER_ID, 'realtime')) {
      // Catch-up carries what a peer missed when a connection opens; this carries
      // what this device writes while one is already open.
      stops.push(
        startLivePeerSync({
          db,
          coordinator,
          providerId: P2P_PROVIDER_ID,
          deviceId: async () => String((await writerJournalIdentity()).deviceId),
        }),
      );
    }
  } catch (error) {
    teardown();
    throw error;
  }
  // Compaction is best-effort housekeeping after boot has succeeded: a failure
  // to compact must never stop sync from starting, and boot must never wait on a
  // journal scan.
  compactJournal(db).catch((error: unknown) => {
    appLogger.warn('journal compaction failed', error);
  });
  return teardown;
};
