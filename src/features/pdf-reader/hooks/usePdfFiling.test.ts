import { act, renderHook } from '@testing-library/react';
import { db } from '@/core/database/db';
import { useUI } from '@/core/state/ui';
import { samplePdf } from '@/shared/testing/fixtures/mediaFixture';
import { usePdfFiling } from './usePdfFiling';

describe('usePdfFiling', () => {
  it('only focuses a saved card and clears a previous failure on success', async () => {
    const { result } = renderHook(() => usePdfFiling('s1'));
    await act(async () => {
      expect(await result.current.file(samplePdf.id)).toBe(false);
    });
    expect(result.current.failed).toBe(true);
    expect(await db.notes.count()).toBe(0);
    await db.media.put(samplePdf);
    await act(async () => {
      expect(await result.current.file(samplePdf.id)).toBe(true);
    });
    expect(result.current.failed).toBe(false);
    const [note] = await db.notes.toArray();
    expect(useUI.getState().focusedNoteId).toBe(note.id);
  });
});
