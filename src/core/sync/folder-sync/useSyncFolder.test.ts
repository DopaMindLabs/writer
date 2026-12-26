import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import { sampleSpace } from '@/shared/testing/fixtures/fixtures';
import { useSyncFolder } from './useSyncFolder';

describe('useSyncFolder', () => {
  it('reports last synced from the syncs table', async () => {
    await db.syncs.put({
      id: 'x',
      spaceId: sampleSpace.id,
      when: 1234,
      kind: 'manual',
      status: 'ok',
      size: 1,
    });
    const { result } = renderHook(() => useSyncFolder());
    await waitFor(() => { expect(result.current.lastSyncedAt).toBe(1234); });
    expect(result.current.supported).toBe(false);
    expect(result.current.folderName).toBeNull();
  });
});
