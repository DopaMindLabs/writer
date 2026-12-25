import { act, renderHook, waitFor } from '@testing-library/react';
import { useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { NotebookPage } from 'writer-notebook/core';
import { AllProviders } from '@/test/test-utils';
import { useNotebookPageSelection } from './useNotebookPageSelection';

const page = (id: string, order: number): NotebookPage => ({
  id,
  notebookId: 'nb1',
  order,
  sourceAssetId: `${id}-source`,
  thumbnailAssetId: `${id}-thumb`,
  width: 100,
  height: 200,
  rotation: 0,
  createdAt: 1,
  updatedAt: 1,
});

describe('useNotebookPageSelection', () => {
  it('falls back to the first page and keeps explicit page changes addressable', async () => {
    const pages = [page('p1', 0), page('p2', 1)];
    const wrapper = ({ children }: { children: ReactNode }) => (
      <AllProviders initialEntries={['/s/s1/notebooks/nb1?page=missing']}>{children}</AllProviders>
    );
    const { result } = renderHook(() => useNotebookPageSelection(pages), { wrapper });
    await waitFor(() => { expect(result.current.selected?.id).toBe('p1'); });
    act(() => { result.current.selectPage('p2'); });
    await waitFor(() => { expect(result.current.selected?.id).toBe('p2'); });
  });
});

it('waits for the first query before correcting a page link and preserves other parameters', async () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AllProviders initialEntries={['/s/s1/notebooks/nb1?page=p2&view=full']}>{children}</AllProviders>
  );
  const { result, rerender } = renderHook(
    (pages: NotebookPage[] | undefined) => ({
      selection: useNotebookPageSelection(pages),
      search: useLocation().search,
    }),
    { wrapper, initialProps: undefined },
  );
  expect(result.current.search).toBe('?page=p2&view=full');
  rerender([page('p1', 0), page('p2', 1)]);
  expect(result.current.selection.selected?.id).toBe('p2');
  expect(result.current.search).toBe('?page=p2&view=full');
  rerender([]);
  await waitFor(() => { expect(result.current.search).toBe('?view=full'); });
});

it('keeps pages reachable as folder metadata arrives and follows the selected page across moves', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AllProviders initialEntries={['/s/s1/notebooks/nb1?page=p2']}>{children}</AllProviders>
  );
  const folders = [{ id: 'a', title: 'Logic' }, { id: 'b', title: 'Notes' }];
  const { result, rerender } = renderHook(({ id, ready }) => useNotebookPageSelection(
    [page('p1', 0), { ...page('p2', 1), folderId: id }], ready ? folders : [],
  ), { wrapper, initialProps: { id: 'a', ready: false } });
  expect(result.current.root.pages).toHaveLength(2);
  expect(result.current.selected?.id).toBe('p2');
  rerender({ id: 'a', ready: true });
  expect(result.current.active.folder?.title).toBe('Logic');
  expect(result.current.root.pages).toHaveLength(1);
  rerender({ id: 'b', ready: true });
  expect(result.current.active.folder?.title).toBe('Notes');
  expect(result.current.selected?.id).toBe('p2');
  act(() => { result.current.selectFolder('a'); });
  expect(result.current.selected).toBeUndefined();
  expect(result.current.active.folder?.title).toBe('Logic');
  act(() => { result.current.selectFolder(); });
  expect(result.current.selected?.id).toBe('p1');
});

it('does not reopen a removed page before the latest page query arrives', () => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AllProviders initialEntries={['/s/s1/notebooks/nb1?page=p1&view=full']}>{children}</AllProviders>
  );
  const folders = [{ id: 'notes', title: 'Notes' }];
  const filed = { ...page('p2', 1), folderId: 'notes' };
  const { result, rerender } = renderHook((pages: NotebookPage[]) => ({
    ...useNotebookPageSelection(pages, folders), search: useLocation().search,
  }), { wrapper, initialProps: [page('p1', 0), filed] });
  act(() => { result.current.selectFolder(undefined, 'p1'); });
  expect(result.current.selected).toBeUndefined();
  expect(result.current.search).toBe('?view=full&folder=');
  rerender([filed]);
  expect(result.current.selected).toBeUndefined();
  act(() => { result.current.selectFolder('notes'); });
  expect(result.current.selected?.id).toBe('p2');
  expect(result.current.search).toBe('?view=full&page=p2');
});
