import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { NotebookPage } from 'writer-notebook/core';

export const useNotebookPageSelection = <TPage extends NotebookPage>(pages: readonly TPage[] | undefined) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('page');
  const loading = pages === undefined;
  const selected: TPage | undefined = pages?.find(({ id }) => id === requestedId) ?? pages?.[0];

  useEffect(() => {
    const selectedId = selected?.id ?? null;
    if (loading || requestedId === selectedId) return;
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (selectedId) next.set('page', selectedId);
      else next.delete('page');
      return next;
    }, { replace: true });
  }, [loading, requestedId, selected?.id, setSearchParams]);

  const selectPage = (pageId: string): void => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('page', pageId);
      return next;
    });
  };

  return { selected, selectPage };
};
