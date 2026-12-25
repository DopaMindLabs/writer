import { useState } from 'react';
import type { FolderEdit, NotebookFolder } from 'writer-notebook/core';
import type { WriterNotebookPage } from '@/db/schema';
import { newId } from '@/lib/ids';
import { changeNotebookFolders } from '@/lib/writerNotebookIntegration/notebookFolders';
import type { useNotebookPageSelection } from './useNotebookPageSelection';

type Selection = ReturnType<typeof useNotebookPageSelection<WriterNotebookPage>>;
interface Draft { folder?: NotebookFolder; pages?: readonly string[] }
interface Range { anchor: string; ids: readonly string[] }

const usePageRange = ({ active, selected, selectPage }: Selection) => {
  const [range, setRange] = useState<Range>();
  const current = selected?.id;
  const picked = range?.anchor === current && range !== undefined
    ? active.pages.filter((p) => range.ids.includes(p.id)).map((p) => p.id)
    : [];
  const select = (id: string, extend = false) => {
    const start = active.pages.findIndex((p) => p.id === current);
    const end = active.pages.findIndex((p) => p.id === id);
    if (extend && current && start >= 0 && end >= 0) {
      const rows = active.pages.slice(Math.min(start, end), Math.max(start, end) + 1);
      setRange({ anchor: current, ids: rows.map((p) => p.id) });
    } else {
      setRange(undefined);
      selectPage(id);
    }
  };
  return { picked, select, clear: () => { setRange(undefined); } };
};

export const useNotebookFolders = (spaceId: string, book: string, selection: Selection) => {
  const [draft, setDraft] = useState<Draft>();
  const [removing, setRemoving] = useState<NotebookFolder>();
  const [failed, setFailed] = useState(false);
  const range = usePageRange(selection);
  const { groups, active, root, selected, selectFolder } = selection;
  const pageIds = range.picked.length ? range.picked : selected ? [selected.id] : [];
  const change = changeNotebookFolders(spaceId, book);
  const run = (edit: FolderEdit) => {
    setFailed(false);
    void change(edit).then(() => {
      setDraft(undefined);
      range.clear();
      if (edit.kind === 'create' && !edit.pages) selectFolder(edit.id);
      if (edit.kind === 'delete' && active.folder?.id === edit.id && !selected) selectFolder();
      if (edit.kind === 'file' && !edit.pages.includes(selected?.id ?? '')) selection.selectPage(edit.pages[0]);
    }).catch(() => { setFailed(true); });
  };
  const submit = (title: string) => {
    if (!draft || !title.trim()) return;
    if (draft.folder) run({ kind: 'rename', id: draft.folder.id, title });
    else run({ kind: 'create', id: newId(), title, ...(draft.pages ? { pages: draft.pages } : {}) });
  };
  const open = (id?: string) => {
    range.clear();
    selectFolder(id);
  };
  const movePages = (id: string | null, pages: readonly string[] = pageIds) => {
    if (pages.length) run({ kind: 'file', id, pages });
  };
  return {
    groups, active, root, draft, submit, failed, open, movePages, removing, setRemoving,
    select: range.select, picked: range.picked,
    create: () => { setDraft({}); },
    createAndMove: () => { setDraft({ pages: pageIds }); },
    rename: (folder: NotebookFolder) => { setDraft({ folder }); },
    cancel: () => { setDraft(undefined); setFailed(false); },
    remove: (id: string) => { run({ kind: 'delete', id }); },
    reorder: (id: string, step: -1 | 1) => { run({ kind: 'move', id, step }); },
  };
};

export type NotebookFolders = ReturnType<typeof useNotebookFolders> & {
  addPage: (destination: string) => void;
  disableAdd: boolean;
};
