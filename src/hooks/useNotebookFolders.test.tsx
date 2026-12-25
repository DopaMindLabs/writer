import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { db } from '@/db/db';
import { sampleMetadata } from '@/test/fixtures';
import { bayes, logic, revision, sampleFolders } from '@/test/notebookFolders';
import { AllProviders } from '@/test/test-utils';
import { useNotebookFolders } from './useNotebookFolders';
import { useNotebookPageSelection } from './useNotebookPageSelection';
import { useWriterNotebookPages } from './useWriterNotebookPages';
import { useWriterNotebooks } from './useWriterNotebooks';

const openNotebook = async () => {
  await db.writerNotebooks.put({
    ...sampleMetadata('s1'), id: 'nb1', spaceId: 's1', title: 'Lectures', createdAt: 1, updatedAt: 1,
    folders: [logic, bayes, revision],
  });
  await db.writerNotebookPages.bulkPut(sampleFolders().groups.flatMap((group) => group.pages));
  const wrapper = ({ children }: { children: ReactNode }) => (
    <AllProviders initialEntries={['/s/s1/notebooks/nb1?page=p3']}>{children}</AllProviders>
  );
  const { result } = renderHook(() => {
    const books = useWriterNotebooks('s1');
    const pages = useWriterNotebookPages('s1', 'nb1');
    const selection = useNotebookPageSelection(pages, books?.[0]?.folders);
    const folders = useNotebookFolders('s1', 'nb1', selection);
    return { ...folders, page: selection.selected?.id, search: useLocation().search };
  }, { wrapper });
  await waitFor(() => { expect(result.current.active.folder).toEqual(bayes); });
  return result;
};

it('opens an empty folder by name and returns to unfiled pages when it is deleted', async () => {
  const result = await openNotebook();
  act(() => { result.current.submit('No draft'); });
  act(() => { result.current.create(); });
  act(() => { result.current.submit('  '); });
  expect(result.current.draft).toEqual({});
  act(() => { result.current.submit(' Essays '); });
  await waitFor(() => { expect(result.current.active.folder?.title).toBe('Essays'); });
  const id = result.current.active.folder?.id;
  expect(result.current.search).toBe('?folder=' + String(id));
  expect(result.current.page).toBeUndefined();
  expect(result.current.draft).toBeUndefined();
  act(() => { result.current.movePages(logic.id); });
  act(() => { result.current.setRemoving(result.current.active.folder); });
  expect(result.current.removing?.title).toBe('Essays');
  if (!id) throw new Error('Missing folder ID');
  act(() => { result.current.remove(id); });
  await waitFor(() => { expect(result.current.search).toBe('?page=p4'); });
  expect(result.current.groups).toHaveLength(4);
  expect(result.current.failed).toBe(false);
});

it('renames and reorders a folder without changing the open page', async () => {
  const result = await openNotebook();
  act(() => { result.current.rename(bayes); });
  expect(result.current.draft?.folder).toEqual(bayes);
  act(() => { result.current.submit('Probability'); });
  await waitFor(() => { expect(result.current.active.folder?.title).toBe('Probability'); });
  act(() => { result.current.reorder(bayes.id, -1); });
  await waitFor(() => { expect(result.current.groups[0].folder?.id).toBe(bayes.id); });
  act(() => { result.current.remove(logic.id); });
  await waitFor(() => { expect(result.current.root.pages.map((p) => p.id)).toEqual(['p1', 'p4', 'p5']); });
  expect(result.current.search).toBe('?page=p3');
});

it('files a reverse selection in page order and keeps the original page link', async () => {
  const result = await openNotebook();
  act(() => { result.current.select('p2', true); });
  expect(result.current.picked).toEqual(['p2', 'p3']);
  act(() => { result.current.createAndMove(); });
  act(() => { result.current.submit('Examples'); });
  await waitFor(() => { expect(result.current.active.folder?.title).toBe('Examples'); });
  expect(result.current.active.pages.map((p) => p.id)).toEqual(['p2', 'p3']);
  expect(result.current.picked).toEqual([]);
  expect(result.current.search).toBe('?page=p3');
  act(() => { result.current.movePages(null); });
  await waitFor(() => { expect(result.current.root.pages.map((p) => p.id)).toEqual(['p3', 'p4', 'p5']); });
  expect(result.current.page).toBe('p3');
});

it('opens a dragged page if it was outside the selection and clears ranges on navigation', async () => {
  const result = await openNotebook();
  act(() => { result.current.select('p2'); });
  act(() => { result.current.select('p3', true); });
  expect(result.current.picked).toEqual(['p2', 'p3']);
  act(() => { result.current.open(revision.id); });
  expect(result.current.picked).toEqual([]);
  expect(result.current.page).toBeUndefined();
  act(() => { result.current.movePages(logic.id, ['p4']); });
  await waitFor(() => { expect(result.current.search).toBe('?page=p4'); });
  await waitFor(() => { expect(result.current.active.folder).toEqual(logic); });
  act(() => { result.current.remove(logic.id); });
  await waitFor(() => { expect(result.current.active).toEqual(result.current.root); });
  expect(result.current.page).toBe('p4');
});

it('preserves selected pages on a failed move and lets the writer cancel or retry', async () => {
  const result = await openNotebook();
  act(() => { result.current.select('p2', true); });
  act(() => { result.current.movePages('missing'); });
  await waitFor(() => { expect(result.current.failed).toBe(true); });
  expect(result.current.picked).toEqual(['p2', 'p3']);
  expect(result.current.active.folder).toEqual(bayes);
  act(() => { result.current.cancel(); });
  expect(result.current.failed).toBe(false);
  act(() => { result.current.movePages(revision.id); });
  await waitFor(() => { expect(result.current.active.folder).toEqual(revision); });
  expect(result.current.active.pages).toHaveLength(2);
  expect(result.current.picked).toEqual([]);
});
