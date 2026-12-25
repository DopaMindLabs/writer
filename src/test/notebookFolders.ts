import { groupPages } from 'writer-notebook/core';
import type { WriterNotebookPage } from '@/db/schema';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';
import { sampleMetadata } from './fixtures';

export const logic = { id: 'logic', title: 'Logic' };
export const bayes = { id: 'bayes', title: 'Bayes nets' };
export const revision = { id: 'revision', title: 'Exam revision' };

const page = (order: number, folderId?: string): WriterNotebookPage => ({
  ...sampleMetadata('s1'), id: 'p' + String(order), spaceId: 's1', notebookId: 'nb1', order,
  kind: 'ink', guide: order % 2 ? 'grid' : 'ruled', folderId, createdAt: 1, updatedAt: 1,
});

const groups = groupPages([logic, bayes, revision], [
  page(1, logic.id), page(2, bayes.id), page(3, bayes.id), page(4), page(5),
]);
const noop = () => {};

export const sampleFolders = (overrides: Partial<NotebookFolders> = {}): NotebookFolders => ({
  groups, active: groups[1], root: groups[3], draft: undefined, removing: undefined, failed: false,
  picked: [], disableAdd: false, addPage: noop, select: noop, open: noop, movePages: noop,
  submit: noop, create: noop, createAndMove: noop, rename: noop, cancel: noop,
  remove: noop, reorder: noop, setRemoving: noop, ...overrides,
});
