import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { WriterNotebookAsset, WriterNotebookPage } from '@/db/schema';
import { useSpace } from '@/hooks/useSpaces';
import { useUI } from '@/store/ui';
import { createWriterNotebookSdk, WRITER_NOTEBOOK_LIMITS } from '@/lib/writerNotebookIntegration';
import { useNotebookPageImport } from './useNotebookPageImport';
import { useNotebookPageActions } from './useNotebookPageActions';
import { useNotebookFolders } from './useNotebookFolders';
import { useNotebookPageSelection } from './useNotebookPageSelection';
import { useWriterNotebookAssets, useWriterNotebookPages } from './useWriterNotebookPages';
import { useWriterNotebooks } from './useWriterNotebooks';

const noPages: readonly WriterNotebookPage[] = [];

const useNotebookRoute = (spaceId?: string, notebookId?: string) => {
  const notebooks = useWriterNotebooks(spaceId);
  const pages = useWriterNotebookPages(spaceId, notebookId);
  const assets = useWriterNotebookAssets(spaceId, notebookId);
  if (!spaceId || !notebookId) return { kind: 'invalid' } as const;
  if (!notebooks || !assets || !pages) return { kind: 'loading' } as const;
  const notebook = notebooks.find(({ id }) => id === notebookId);
  if (!notebook) return { kind: 'not-found', spaceId } as const;
  return { kind: 'ready', spaceId, notebook, pages, assets } as const;
};

const useBlankPage = (spaceId: string, notebookId: string, folderId?: string) => {
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);
  const [next, setNext] = useState<{ book: string; id: string } | null>(null);
  const addTo = (destination?: string) => {
    setFailed(false);
    setAdding(true);
    void createWriterNotebookSdk(spaceId).addPaperPage(notebookId, destination)
      .then(({ id }) => { setNext({ book: notebookId, id }); })
      .catch(() => { setFailed(true); })
      .finally(() => { setAdding(false); });
  };
  return { add: () => { addTo(folderId); }, addTo, adding, failed, next: next?.book === notebookId ? next.id : null, setNext };
};

const selectedAssets = (assets: readonly WriterNotebookAsset[], page?: WriterNotebookPage) => ({
  source: page && assets.find(({ id }) => id === page.sourceAssetId),
  vector: page?.vectorAssetId ? assets.find(({ id }) => id === page.vectorAssetId) : undefined,
});

export const useWriterNotebookScreenModel = () => {
  const { spaceId, notebookId } = useParams<{ spaceId: string; notebookId: string }>();
  const space = useSpace(spaceId);
  const route = useNotebookRoute(spaceId, notebookId);
  const { pages: loadedPages, notebook } = route.kind === 'ready' ? route : {};
  const selection = useNotebookPageSelection(loadedPages, notebook?.folders);
  const pages = loadedPages ?? noPages;
  const folderId = selection.active.folder?.id;
  const visible = selection.active.pages;
  const scope = spaceId ?? '';
  const book = notebookId ?? '';
  const controller = useNotebookFolders(scope, book, selection);
  const blank = useBlankPage(scope, book, folderId);
  useEffect(() => {
    if (blank.next && pages.some(({ id }) => id === blank.next)) {
      selection.selectPage(blank.next);
      blank.setNext(null);
    }
  }, [blank, pages, selection]);
  const importer = useNotebookPageImport(scope, book, folderId);
  const atPageLimit = pages.length >= WRITER_NOTEBOOK_LIMITS.maxPagesPerNotebook;
  const folders = {
    ...controller, addPage: blank.addTo, disableAdd: importer.processing || atPageLimit || blank.adding,
  };
  const actions = useNotebookPageActions({
    spaceId: scope, allPages: pages, pages: visible, selected: selection.selected, selectPage: folders.select,
    onEmpty: () => { selection.selectFolder(folderId, selection.selected?.id); },
  });
  const lastDocId = useUI((state) => state.currentDocId);
  const setCurrentSpaceId = useUI((state) => state.setCurrentSpaceId);

  useEffect(() => { if (spaceId) setCurrentSpaceId(spaceId); }, [spaceId, setCurrentSpaceId]);

  if (route.kind !== 'ready') return route;
  const selected = selection.selected;
  const pageIndex = selected ? visible.findIndex(({ id }) => id === selected.id) : -1;
  return {
    kind: 'ready', spaceId: route.spaceId, space, notebook: route.notebook, pages: visible, folders,
    assets: route.assets, selection, importer, blank, actions, lastDocId,
    ...selectedAssets(route.assets, selected), pageIndex,
    folderName: folders.active.folder?.title,
    atPageLimit,
  } as const;
};
