import { act, renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import type { WriterNotebookPage } from '@/core/database/schema';
import { sampleMetadata } from '@/shared/testing/fixtures/fixtures';
import { useNotebookPageActions } from './useNotebookPageActions';

const page = (id: string, order: number): WriterNotebookPage => ({
  ...sampleMetadata('s1'),
  id, notebookId: 'nb1', spaceId: 's1', order,
  sourceAssetId: `${id}-source`, thumbnailAssetId: `${id}-thumb`,
  width: 100, height: 200, rotation: 0, createdAt: 1, updatedAt: 1,
});

const seed = async (pages: readonly WriterNotebookPage[]): Promise<void> => {
  await db.writerNotebooks.put({
    ...sampleMetadata('s1'), id: 'nb1', spaceId: 's1', title: 'Notebook', createdAt: 1, updatedAt: 1,
  });
  await db.writerNotebookPages.bulkPut([...pages]);
};

describe('useNotebookPageActions', () => {
  it('navigates, rotates and chooses the nearest page after deletion', async () => {
    const pages = [page('p1', 0), page('p2', 1)];
    await seed(pages);
    const selectPage = vi.fn();
    const { result } = renderHook(() => useNotebookPageActions({
      spaceId: 's1', pages, selected: pages[0], selectPage,
    }));

    act(() => { result.current.next(); });
    expect(selectPage).toHaveBeenCalledWith('p2');
    act(() => { result.current.rotate(); });
    await waitFor(async () => { expect((await db.writerNotebookPages.get('p1'))?.rotation).toBe(90); });
    selectPage.mockClear();
    act(() => { result.current.deletePage(); });
    await waitFor(() => { expect(result.current.focusPageId).toBe('p2'); });
    expect(selectPage).toHaveBeenCalledExactlyOnceWith('p2');
    expect(await db.writerNotebookPages.get('p1')).toBeUndefined();
  });

  it('requests focus for the add-photo action after deleting the final page', async () => {
    const pages = [page('p1', 0)];
    await seed(pages);
    let currentPages: readonly WriterNotebookPage[] = pages;
    const { result, rerender } = renderHook(() => useNotebookPageActions({
      spaceId: 's1', pages: currentPages, selected: currentPages[0], selectPage: vi.fn(),
    }));

    act(() => { result.current.deletePage(); });
    await waitFor(async () => { expect(await db.writerNotebookPages.get('p1')).toBeUndefined(); });
    currentPages = [];
    rerender();
    await waitFor(() => { expect(result.current.focusAddAction).toBe(true); });
  });
});

it('moves the selected page in both directions and reports a stale selection', async () => {
  const pages = [page('p1', 0), page('p2', 1)];
  await seed(pages);
  const selectPage = vi.fn();
  const { result, rerender } = renderHook(
    ({ rows }: { rows: WriterNotebookPage[] }) => useNotebookPageActions({
      spaceId: 's1', pages: rows, selected: rows.find(({ id }) => id === 'p1'), selectPage,
    }),
    { initialProps: { rows: pages } },
  );
  act(() => { result.current.previous(); });
  expect(selectPage).not.toHaveBeenCalled();
  act(() => { result.current.moveLater(); });
  await waitFor(async () => { expect((await db.writerNotebookPages.get('p1'))?.order).toBe(1); });
  rerender({ rows: [pages[1], pages[0]] });
  act(() => { result.current.moveEarlier(); });
  await waitFor(async () => { expect((await db.writerNotebookPages.get('p1'))?.order).toBe(0); });
  await db.writerNotebookPages.delete('p1');
  act(() => { result.current.rotate(); });
  await waitFor(() => { expect(result.current.error).toContain('Unknown page'); });
});

it('leaves navigation and storage alone with no selected page', async () => {
  const pages = [page('p1', 0)];
  await seed(pages);
  const selectPage = vi.fn();
  const { result } = renderHook(() => useNotebookPageActions({
    spaceId: 's1', pages, selected: undefined, selectPage,
  }));
  act(() => {
    result.current.rotate();
    result.current.moveEarlier();
    result.current.deletePage();
  });
  expect(result.current.error).toBeNull();
  expect(selectPage).not.toHaveBeenCalled();
  expect(await db.writerNotebookPages.get('p1')).toEqual(pages[0]);
});
