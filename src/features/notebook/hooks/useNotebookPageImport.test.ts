import { act, renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import { sampleMetadata } from '@/shared/testing/fixtures/fixtures';

const { processPageImageMock } = vi.hoisted(() => ({ processPageImageMock: vi.fn() }));
vi.mock('writer-notebook/browser', () => ({
  processPageImage: processPageImageMock,
}));

import { useNotebookPageImport } from './useNotebookPageImport';

const processed = (label: string) => ({
  source: {
    blob: new Blob([`source-${label}`], { type: 'image/webp' }),
    mime: 'image/webp',
    width: 100,
    height: 200,
  },
  thumbnail: {
    blob: new Blob([`thumb-${label}`], { type: 'image/webp' }),
    mime: 'image/webp',
    width: 50,
    height: 100,
  },
});

describe('useNotebookPageImport', () => {
  it('processes selected photos sequentially and preserves their order', async () => {
    await db.writerNotebooks.put({
      ...sampleMetadata('s1'),
      id: 'nb1', spaceId: 's1', title: 'Notebook', createdAt: 1, updatedAt: 1,
    });
    processPageImageMock
      .mockResolvedValueOnce(processed('a'))
      .mockResolvedValueOnce(processed('b'));
    const { result } = renderHook(() => useNotebookPageImport('s1', 'nb1'));

    act(() => {
      result.current.importFiles([
        new File(['a'], 'a.jpg', { type: 'image/jpeg' }),
        new File(['b'], 'b.jpg', { type: 'image/jpeg' }),
      ]);
    });

    await waitFor(() => { expect(result.current.processing).toBe(false); });
    const pages = await db.writerNotebookPages.where('notebookId').equals('nb1').sortBy('order');
    expect(pages.map(({ order }) => order)).toEqual([0, 1]);
    expect(processPageImageMock).toHaveBeenCalledTimes(2);
  });
});

it('reports image decoding failures and releases the import action', async () => {
  processPageImageMock.mockRejectedValueOnce(new Error('Invalid image'));
  const { result } = renderHook(() => useNotebookPageImport('s1', 'nb1'));
  act(() => { result.current.importFiles([]); });
  expect(processPageImageMock).not.toHaveBeenCalled();
  act(() => { result.current.importFiles([new File(['bad'], 'bad.png')]); });
  await waitFor(() => { expect(result.current.error).toBe('Invalid image'); });
  expect(result.current.processing).toBe(false);
  expect(await db.writerNotebookPages.count()).toBe(0);
});

it('reports one remaining place before decoding any of two selected photos', async () => {
  await db.writerNotebooks.put({
    ...sampleMetadata('s1'), id: 'nb1', spaceId: 's1', title: 'Notebook', createdAt: 1, updatedAt: 1,
  });
  await db.writerNotebookPages.bulkPut(Array.from({ length: 99 }, (_, order) => ({
    ...sampleMetadata('s1'), id: String(order), notebookId: 'nb1', spaceId: 's1', order,
    sourceAssetId: `source-${String(order)}`, thumbnailAssetId: `thumb-${String(order)}`,
    width: 100, height: 200, rotation: 0 as const, createdAt: 1, updatedAt: 1,
  })));
  processPageImageMock.mockResolvedValue(processed('a'));
  const { result } = renderHook(() => useNotebookPageImport('s1', 'nb1'));
  act(() => {
    result.current.importFiles([new File(['a'], 'a.png'), new File(['b'], 'b.png')]);
  });
  await waitFor(() => { expect(result.current.processing).toBe(false); });
  expect(result.current.error).toContain('1 more photo');
  expect(processPageImageMock).not.toHaveBeenCalled();
  expect(await db.writerNotebookPages.count()).toBe(99);
});
