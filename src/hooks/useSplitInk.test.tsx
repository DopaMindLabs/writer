import type { ReactNode } from 'react';
import { act, renderHook, waitFor } from '@/test/test-utils';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { db } from '@/db/db';
import { sampleWriterNotebook, sampleWriterNotebookPage } from '@/test/fixtures';
import { createWriterNotebookSdk } from '@/lib/writerNotebookIntegration';
import { useSplitInk } from './useSplitInk';

const open = (path: string) => renderHook(() => ({ ink: useSplitInk('s1'), search: useLocation().search }), {
  wrapper: ({ children }: { children: ReactNode }) => <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>,
});

it('counts photo pages, repairs stale links and keeps unrelated query parameters', async () => {
  await db.writerNotebooks.put(sampleWriterNotebook);
  await db.writerNotebookPages.put(sampleWriterNotebookPage);
  const sdk = createWriterNotebookSdk('s1');
  const first = await sdk.addPaperPage(sampleWriterNotebook.id);
  const last = await sdk.addPaperPage(sampleWriterNotebook.id);
  const { result } = open('/?with=notebook:notebook1&page=stale&focus=1');
  await waitFor(() => { expect(result.current.ink.selected?.page.id).toBe(first.id); });
  expect(result.current.ink.options.map(({ label }) => label)).toEqual(['Field notebook · page 2', 'Field notebook · page 3']);
  act(() => { expect(result.current.ink.choose('ink:' + last.id)).toBe(true); });
  expect(result.current.ink.selected?.page.id).toBe(last.id);
  expect(result.current.search).toContain('focus=1');
});

it('falls back to Brain Space when the requested notebook is unavailable', async () => {
  const { result } = open('/?with=notebook:missing&page=unavailable');
  await waitFor(() => { expect(result.current.search).toBe('?with=dump'); });
  expect(result.current.ink.choose('ink:unavailable')).toBe(false);
});

it('includes the folder in the picker and numbers pages within the folder', async () => {
  await db.writerNotebooks.put({ ...sampleWriterNotebook, folders: [{ id: 'a', title: 'Logic' }] });
  await db.writerNotebookPages.put(sampleWriterNotebookPage);
  await createWriterNotebookSdk('s1').addPaperPage(sampleWriterNotebook.id, 'a');
  const { result } = open('/');
  await waitFor(() => { expect(result.current.ink.options.map(({ label }) => label)).toEqual(['Field notebook / Logic · page 1']); });
});
