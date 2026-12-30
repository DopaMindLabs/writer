import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import { sampleSpace } from '@/shared/testing/fixtures/fixtures';
import { DEFAULT_INTERVAL_MIN, INHERIT_INTERVAL } from '@/core/sync/folder-sync/folderSync';
import { useSpaceInterval } from './useSpaceInterval';

describe('useSpaceInterval', () => {
  beforeEach(async () => {
    await db.spaces.put(sampleSpace);
  });

  it('resolves inheritance and overrides', async () => {
    await db.syncConfigs.put({ spaceId: 'global', intervalMin: 30 });
    const { result } = renderHook(() => useSpaceInterval(sampleSpace.id));
    await waitFor(() =>
      { expect(result.current).toEqual({ own: INHERIT_INTERVAL, effective: 30 }); },
    );

    await db.syncConfigs.put({ spaceId: sampleSpace.id, intervalMin: 5 });
    await waitFor(() =>
      { expect(result.current).toEqual({ own: 5, effective: 5 }); },
    );
  });

  it('returns defaults when no space id is given', async () => {
    const { result } = renderHook(() => useSpaceInterval(null));
    await waitFor(() => {
      expect(result.current).toEqual({
        own: INHERIT_INTERVAL,
        effective: DEFAULT_INTERVAL_MIN,
      });
    });
  });
});
