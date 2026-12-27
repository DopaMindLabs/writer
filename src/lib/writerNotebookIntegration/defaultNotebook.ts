import type { PrincipalId } from 'writer-sync/core';
import { db } from '@/db/db';
import type { LoremDB } from '@/db/LoremDB';
import type { WriterNotebook } from '@/db/schema';
import i18n from '@/i18n';
import { newId } from '@/lib/ids';
import { invariant } from '@/lib/invariant';
import { currentPrincipal, newEntityMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';

export const defaultNotebook = (spaceId: string, principal: PrincipalId): WriterNotebook => {
  const now = Date.now();
  return {
    ...newEntityMetadata(spaceId, principal),
    id: newId(), spaceId, title: i18n.t('chrome:sidebar.defaultNotebook'),
    createdAt: now, updatedAt: now,
  };
};

// A paired device can receive the space before its notebooks. Only fill the
// gap on activation, and recheck inside the write transaction for other tabs.
export const openFirstNotebook = async (spaceId: string, database: LoremDB = db) => {
  const principal = await currentPrincipal();
  return database.transaction('rw', [database.spaces, database.writerNotebooks], async () => {
    invariant(await database.spaces.get(spaceId), 'Space unavailable');
    const first = await database.writerNotebooks.where('spaceId').equals(spaceId).first();
    if (first) return first;
    const book = defaultNotebook(spaceId, principal);
    await database.writerNotebooks.add(book);
    return book;
  });
};
