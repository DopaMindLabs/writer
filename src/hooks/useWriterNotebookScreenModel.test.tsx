import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { ROUTE_PATHS, RouteName, routes } from '@/lib/routes';
import { sampleSpace, sampleWriterNotebook, sampleWriterNotebookPage } from '@/test/fixtures';
import { AllProviders } from '@/test/test-utils';
import * as notebooks from './useWriterNotebooks';
import * as pages from './useWriterNotebookPages';
import { useWriterNotebookScreenModel } from './useWriterNotebookScreenModel';

const notebookUrl = routes.writerNotebook(sampleSpace.id, sampleWriterNotebook.id);

const NotebookRoute = ({ children }: { children: ReactNode }) => (
  <AllProviders initialEntries={[`${notebookUrl}?folder=&view=full`]}>
    <Routes>
      <Route path={ROUTE_PATHS[RouteName.WriterNotebook]} element={children} />
    </Routes>
  </AllProviders>
);

it('keeps an empty Pages link when a filed page arrives before the notebook and assets', () => {
  const folder = { id: 'notes', title: 'Notes' };
  const books = vi.spyOn(notebooks, 'useWriterNotebooks').mockReturnValue(undefined);
  const assets = vi.spyOn(pages, 'useWriterNotebookAssets').mockReturnValue(undefined);
  vi.spyOn(pages, 'useWriterNotebookPages').mockReturnValue([
    { ...sampleWriterNotebookPage, folderId: folder.id },
  ]);
  const { result, rerender } = renderHook(() => ({
    model: useWriterNotebookScreenModel(),
    search: useLocation().search,
  }), { wrapper: NotebookRoute });

  expect(result.current.model.kind).toBe('loading');
  expect(result.current.search).toBe('?folder=&view=full');
  books.mockReturnValue([{ ...sampleWriterNotebook, folders: [folder] }]);
  rerender();
  expect(result.current.search).toBe('?folder=&view=full');
  assets.mockReturnValue([]);
  rerender();
  expect(result.current.model).toMatchObject({ kind: 'ready', pages: [], selection: { selected: undefined } });
  expect(result.current.search).toBe('?folder=&view=full');
});
