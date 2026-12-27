import type { Notebook, NotebookFolder, NotebookPage } from './notebook.types';
import { DEFAULT_NOTEBOOK_LIMITS } from './limits';

export type FolderEdit =
  | { readonly kind: 'create'; readonly id: string; readonly title: string; readonly pages?: readonly string[] }
  | { readonly kind: 'rename'; readonly id: string; readonly title: string }
  | { readonly kind: 'move'; readonly id: string; readonly step: -1 | 1 }
  | { readonly kind: 'delete'; readonly id: string }
  | { readonly kind: 'file'; readonly id: string | null; readonly pages: readonly string[] };

export const checkFolder = (book: Notebook, id: string | undefined) => {
  if (id !== undefined && !book.folders?.some((folder) => folder.id === id)) {
    throw new Error('Unknown notebook folder');
  }
};

export const validateFolders = (folders: readonly NotebookFolder[]) => {
  const ids = new Set<string>();
  for (const { id, title } of folders) {
    if (!id.trim() || id.length > 256 || ids.has(id)) throw new Error('Invalid notebook folder ID');
    if (!title.trim() || title.length > DEFAULT_NOTEBOOK_LIMITS.maxTitleLength) throw new RangeError('Invalid folder name');
    ids.add(id);
  }
};

// Page rows can arrive before their notebook's updated folder list on a peer.
// Keep those pages reachable under Pages until the matching folder arrives.
export const groupPages = <P extends NotebookPage>(folders: readonly NotebookFolder[], pages: readonly P[]) => {
  const byId = new Map<string, P[]>();
  for (const folder of folders) byId.set(folder.id, []);
  const root: P[] = [];
  for (const page of pages) {
    const group = page.folderId ? byId.get(page.folderId) : undefined;
    (group ?? root).push(page);
  }
  return [...folders.map((folder) => ({ folder, pages: byId.get(folder.id) ?? [] })), { folder: undefined, pages: root }];
};

export const folderChanges = (book: Notebook, edit: FolderEdit): readonly NotebookFolder[] => {
  const folders = [...(book.folders ?? [])];
  if (edit.kind === 'create') {
    folders.push({ id: edit.id, title: edit.title.trim() });
  } else {
    checkFolder(book, edit.id ?? undefined);
    const index = folders.findIndex(({ id }) => id === edit.id);
    if (edit.kind === 'rename') folders[index] = { id: edit.id, title: edit.title.trim() };
    if (edit.kind === 'delete') folders.splice(index, 1);
    if (edit.kind === 'move') {
      const target = index + edit.step;
      if (target < 0 || target >= folders.length) throw new RangeError('Invalid folder position');
      folders.splice(target, 0, ...folders.splice(index, 1));
    }
  }
  validateFolders(folders);
  return folders;
};
