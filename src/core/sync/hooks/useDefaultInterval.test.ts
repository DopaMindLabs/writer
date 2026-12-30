import { describe, it, expect } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { db } from '@/core/database/db';
import { DEFAULT_INTERVAL_MIN } from '@/core/sync/folder-sync/folderSync';
import { useDefaultInterval } from './useDefaultInterval';

describe('useDefaultInterval', () => {
  it('falls back to the default then reflects config', async () => {
    const { result } = renderHook(() => useDefaultInterval());
    await waitFor(() => { expect(result.current).toBe(DEFAULT_INTERVAL_MIN); });

    await db.syncConfigs.put({ spaceId: 'global', intervalMin: 30 });
    await waitFor(() => { expect(result.current).toBe(30); });
  });
});
