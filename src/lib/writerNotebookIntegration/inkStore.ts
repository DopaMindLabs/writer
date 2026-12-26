import type { ChangeSet } from '@dopamindlabs/writer-paper/core';
import type { InkPage } from 'writer-notebook/core';
import type { WriterNotebookAsset, WriterNotebookPage } from '@/db/schema';
import { db } from '@/db/db';
import { inkAssetId } from './inkAssetId';
import { readPageAssets } from './notebookAssets';
import { invariant } from '@/lib/invariant';
import { currentPrincipal, newEntityMetadata, touchedEntityMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { encodeStroke, MAX_STROKES, readInk } from './inkDocument';
import { WRITER_NOTEBOOK_LIMITS } from './writerNotebookLimits';

export type WriterInkPage = WriterNotebookPage & InkPage;
interface PreparedStroke { strokeId: string; assetId: string; blob: Blob }

const planWrite = (rows: WriterNotebookAsset[], put: PreparedStroke[], deleted: readonly string[]) => {
  const previous = new Map(rows.map((asset) => [asset.strokeId, asset]));
  const erased = new Set(deleted);
  const remove = rows.filter((row) => row.strokeId && erased.has(row.strokeId)).map((row) => row.id);
  const replaced = new Set([...remove, ...put.map(({ strokeId }) => previous.get(strokeId)?.id)]);
  const kept = rows.filter((asset) => !replaced.has(asset.id));
  const pageBytes = [...kept, ...put.map(({ blob }) => blob)].reduce((sum, item) => sum + item.size, 0);
  invariant(kept.length + put.length <= MAX_STROKES, 'Too many strokes');
  return { previous, remove, pageBytes };
};

export const saveInk = async (page: WriterInkPage, changes: ChangeSet, database = db): Promise<void> => {
  const principal = await currentPrincipal();
  const put = await Promise.all(changes.put.map(async (stroke) => ({
    strokeId: stroke.id, blob: encodeStroke(stroke), assetId: await inkAssetId(page.id, stroke.id),
  })));
  const { spaceId, notebookId } = page;
  const { writerNotebookPages: pages, writerNotebookAssets: assets, writerNotebooks: books } = database;
  await database.transaction('rw', [pages, assets, books], async () => {
    const book = await books.get(notebookId);
    const row = await pages.get(page.id);
    invariant(book?.spaceId === spaceId && row?.spaceId === spaceId &&
      row.notebookId === notebookId && row.kind === 'ink', 'Ink page no longer available');
    const { rows, otherBytes } = await readPageAssets(database, row);
    const { previous, remove, pageBytes } = planWrite(rows, put, changes.remove);
    invariant(otherBytes + pageBytes <= WRITER_NOTEBOOK_LIMITS.maxAggregateAssetBytes, 'Notebook storage limit reached');
    const prepare = ({ strokeId, blob, assetId }: PreparedStroke): WriterNotebookAsset => {
      const current = previous.get(strokeId);
      return {
        id: current?.id ?? assetId, spaceId, notebookId, pageId: row.id, kind: 'ink',
        strokeId, blob, size: blob.size, mime: blob.type, createdAt: current?.createdAt ?? Date.now(),
        ...(current ? touchedEntityMetadata(current, principal) : newEntityMetadata(spaceId, principal)),
      };
    };
    if (remove.length) await assets.bulkDelete(remove);
    const added = put.filter(({ strokeId }) => !previous.has(strokeId));
    const updated = put.filter(({ strokeId }) => previous.has(strokeId));
    if (added.length) await assets.bulkAdd(added.map(prepare));
    if (updated.length) await assets.bulkPut(updated.map(prepare));
    if (changes.guide && changes.guide !== row.guide) await pages.put({
      ...row, guide: changes.guide, updatedAt: Date.now(), ...touchedEntityMetadata(row, principal),
    });
  });
};

export const loadInk = async (target: WriterInkPage, database = db) => {
  const { writerNotebookPages: pages, writerNotebookAssets: assets, writerNotebooks: books } = database;
  const { page, rows } = await database.transaction('r', [pages, assets, books], async () => {
    const book = await books.get(target.notebookId);
    const page = await pages.get(target.id);
    invariant(page?.kind === 'ink' && page.notebookId === target.notebookId &&
      page.spaceId === target.spaceId && book?.spaceId === target.spaceId, 'Invalid ink page');
    const { rows } = await readPageAssets(database, page);
    return { page, rows };
  });
  return readInk(page, rows);
};
