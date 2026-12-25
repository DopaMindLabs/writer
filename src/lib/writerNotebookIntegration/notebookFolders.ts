import { folderChanges, type FolderEdit } from 'writer-notebook/core';
import { db } from '@/db/db';
import type { WriterNotebookPage } from '@/db/schema';
import { invariant } from '@/lib/invariant';
import { currentPrincipal, touchedEntityMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';

const pageChanges = (pages: readonly WriterNotebookPage[], edit: FolderEdit) => {
  if (edit.kind === 'delete') return pages.filter((page) => page.folderId === edit.id);
  if (!('pages' in edit) || !edit.pages) return [];
  const selected = new Set(edit.pages);
  const rows = pages.filter((page) => selected.has(page.id));
  invariant(rows.length === selected.size, 'Unknown notebook page');
  return rows;
};

export const changeNotebookFolders = (spaceId: string, notebookId: string) => async (edit: FolderEdit) => {
  const principal = await currentPrincipal();
  await db.transaction('rw', [db.writerNotebooks, db.writerNotebookPages], async () => {
    const book = await db.writerNotebooks.get(notebookId);
    invariant(book?.spaceId === spaceId, 'Unknown notebook');
    const folders = folderChanges(book, edit);
    const updatedAt = Date.now();
    if (edit.kind !== 'file') {
      await db.writerNotebooks.put({ ...book, folders, updatedAt, ...touchedEntityMetadata(book, principal) });
    }
    if (edit.kind !== 'delete' && !('pages' in edit)) return;
    const pages = await db.writerNotebookPages.where('notebookId').equals(notebookId).toArray();
    const rows = pageChanges(pages.filter((page) => page.spaceId === spaceId), edit);
    const folderId = edit.kind === 'delete' ? undefined : edit.id;
    const changes = rows.map((page) => {
      const content = { ...page };
      delete content.folderId;
      return { ...content, ...(folderId ? { folderId } : {}), updatedAt, ...touchedEntityMetadata(page, principal) };
    });
    if (changes.length) await db.writerNotebookPages.bulkPut(changes);
  });
};
