import { asOperationId } from 'writer-sync/core';
import { renderHook, waitFor } from '@/test/test-utils';
import { sampleMetadata } from '@/test/fixtures';
import { inkController } from '@/test/inkController';
import { encodeStroke } from '@/lib/writerNotebookIntegration/inkDocument';
import { useInkThumbnail } from './useInkThumbnail';

it('reuses unchanged previews and clears a damaged drawing', async () => {
  const page = { id: 'p', notebookId: 'n', kind: 'ink' as const, order: 0, createdAt: 1, updatedAt: 1, guide: 'ruled' as const };
  const blob = encodeStroke(inkController().getDocument().strokes[0]);
  const asset = {
    ...sampleMetadata(), id: 'a', notebookId: 'n', spaceId: 's1', pageId: 'p', kind: 'ink' as const, strokeId: 'dot',
    createdAt: 1, mime: blob.type, size: blob.size, blob,
  };
  const { result, rerender } = renderHook((row) => useInkThumbnail(page, [row]), { initialProps: asset });
  await waitFor(() => { expect(result.current?.type).toMatch(/image\/svg/); });
  const first = result.current;
  const read = vi.spyOn(blob, 'text');
  rerender({ ...asset });
  expect(read).not.toHaveBeenCalled();
  expect(result.current).toBe(first);
  rerender({ ...asset, mutationId: asOperationId('changed'), strokeId: 'wrong' });
  await waitFor(() => { expect(result.current).toBeUndefined(); });
});
