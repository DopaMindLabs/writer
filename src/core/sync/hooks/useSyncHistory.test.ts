import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import { sampleSpace } from '@/shared/testing/fixtures/fixtures';
import { useSyncHistory } from './useSyncHistory';

describe('useSyncHistory', () => {
  it('returns rows across all spaces when no id is given', async () => {
    await db.syncs.bulkPut([
      { id: 'a', spaceId: 's1', when: 100, kind: 'manual', status: 'ok', size: 1 },
      { id: 'b', spaceId: 's2', when: 300, kind: 'auto', status: 'ok', size: 2 },
    ]);
    const { result } = renderHook(() => useSyncHistory());
    await waitFor(() => { expect(result.current).toHaveLength(2); });
    expect(result.current.map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('returns newest-first rows for a space', async () => {
    await db.syncs.bulkPut([
      { id: 'a', spaceId: sampleSpace.id, when: 100, kind: 'manual', status: 'ok', size: 1 },
      { id: 'b', spaceId: sampleSpace.id, when: 200, kind: 'auto', status: 'ok', size: 2 },
      { id: 'c', spaceId: 'other', when: 300, kind: 'auto', status: 'ok', size: 3 },
    ]);
    const { result } = renderHook(() => useSyncHistory(sampleSpace.id));
    await waitFor(() => { expect(result.current).toHaveLength(2); });
    expect(result.current.map((r) => r.id)).toEqual(['b', 'a']);
  });
});
