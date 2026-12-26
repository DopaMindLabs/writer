import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { groupPages, type NotebookFolder, type NotebookPage } from 'writer-notebook/core';

const pageLink = (params: URLSearchParams, id: string | undefined) => {
  const next = new URLSearchParams(params);
  next.delete('folder');
  if (id) next.set('page', id);
  else next.delete('page');
  return next;
};

const resolveGroup = <TPage extends NotebookPage>(
  rows: readonly TPage[], folders: readonly NotebookFolder[], params: URLSearchParams,
) => {
  const requested = params.get('page');
  const folder = params.get('folder');
  const groups = groupPages(folders, rows);
  const root = groups[groups.length - 1];
  const target = rows.find(({ id }) => id === requested) ?? (folder === null ? rows.at(0) : undefined);
  const known = groups.find((group) => target ? group.pages.includes(target) : group.folder?.id === folder);
  const active = known ?? root;
  const selected: TPage | undefined = target ?? active.pages.at(0);
  return { groups, root, active, selected, pendingFolder: !!folder && !known };
};

export const useNotebookPageSelection = <TPage extends NotebookPage>(
  pages: readonly TPage[] | undefined, folders: readonly NotebookFolder[] = [],
) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('page');
  // A committed deletion can reach us before the live query delivers its new rows.
  const [removed, setRemoved] = useState<string>();
  const rows = removed ? pages?.filter((page) => page.id !== removed) : pages;
  const { groups, root, active, selected, pendingFolder } = resolveGroup(rows ?? [], folders, params);
  const loading = pages === undefined;
  const selectedId = selected?.id;
  // Empty folders have their own address. Once a page exists the stable page ID
  // is enough to reopen it, even if it is later moved to another folder.
  useEffect(() => {
    if (loading || pendingFolder || requested === removed || requested === (selectedId ?? null)) return;
    setParams((current) => pageLink(current, selectedId), { replace: true });
  }, [loading, pendingFolder, removed, requested, selectedId, setParams]);

  const selectPage = (pageId: string): void => {
    setParams((current) => pageLink(current, pageId));
  };
  const selectFolder = (id?: string, deleting?: string) => {
    if (deleting) setRemoved(deleting);
    const group = groups.find((entry) => entry.folder?.id === id);
    const first = group?.pages.find((page) => page.id !== deleting);
    setParams((current) => {
      const next = pageLink(current, first?.id);
      if (!first) next.set('folder', id ?? '');
      return next;
    });
  };
  return { selected, selectPage, groups, active, root, selectFolder };
};
