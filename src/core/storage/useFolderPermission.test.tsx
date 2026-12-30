import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { WritePermissionState } from '@/core/sync/folder-sync/folderSync';

const getWritePermissionState =
  vi.fn<() => Promise<WritePermissionState>>();
vi.mock('@/core/sync/folder-sync/folderSync', async (orig) => ({
  ...(await orig<typeof import('@/core/sync/folder-sync/folderSync')>()),
  getWritePermissionState: () => getWritePermissionState(),
}));

import { useFolderPermission } from '@/core/sync/hooks/useFolderPermission';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useFolderPermission', () => {
  it('marks permission lapsed when the browser reports prompt', async () => {
    getWritePermissionState.mockResolvedValue('prompt');
    const { result } = renderHook(() => useFolderPermission('Drafts'));
    await waitFor(() => { expect(result.current.lapsed).toBe(true); });
    expect(result.current.granted).toBe(false);
  });

  it('treats granted (and unknown) as usable, not lapsed', async () => {
    getWritePermissionState.mockResolvedValue('granted');
    const { result } = renderHook(() => useFolderPermission('Drafts'));
    await waitFor(() => { expect(result.current.granted).toBe(true); });
    expect(result.current.lapsed).toBe(false);
  });

  it('refresh re-queries the permission state', async () => {
    getWritePermissionState.mockResolvedValue('prompt');
    const { result } = renderHook(() => useFolderPermission('Drafts'));
    await waitFor(() => { expect(result.current.lapsed).toBe(true); });

    getWritePermissionState.mockResolvedValue('granted');
    act(() => { result.current.refresh(); });
    await waitFor(() => { expect(result.current.granted).toBe(true); });
  });
});
