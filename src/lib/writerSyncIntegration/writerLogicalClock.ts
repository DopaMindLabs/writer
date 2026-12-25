import type { LoremDB } from '@/core/database/LoremDB';
import { createHybridLogicalClock, type HybridLogicalClock } from 'writer-sync/core';

/**
 * The hybrid logical clock for this tab.
 *
 * Every logical time this app produces or accepts passes through this one
 * instance: the metadata facade stamps local mutations with it, the operation
 * factory times deletions with it, and the materialiser merges the timestamps
 * of accepted inbound frames into it. Other tabs share the receipt index.
 * The journal checks its newest entry inside the write transaction, before
 * encrypting a local mutation, even when no tab notification has arrived.
 */
export const writerClock: HybridLogicalClock = createHybridLogicalClock();

/** Only receipts reflect accepted writes. Unswept provider frames cannot set the clock. */
export const restoreWriterClock = async (db: LoremDB): Promise<void> => {
  const newest = await db.syncInbox.orderBy('[logicalAt.millis+logicalAt.counter]').last();
  if (newest) writerClock.observe(newest.logicalAt);
};
