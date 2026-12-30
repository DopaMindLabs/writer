import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createSyncCoordinator } from 'writer-sync/core';
import { useAppBoot } from '@/app/bootstrap/useAppBoot';
import { registerPwa } from '@/core/pwa/registerPwa';
import { startLivePeerSync } from './startLivePeerSync';
import { usePeerCatchUp } from '@/core/sync/coordination/peerCatchUpContext';
import { WriterSyncProvider } from '@/app/providers/WriterSyncProvider';
import { startWriterSync } from '@/core/sync/coordination/startWriterSync';
import { createWriterSyncCoordinator } from '@/core/sync/coordination/createWriterSyncCoordinator';

vi.mock('./startLivePeerSync', () => ({ startLivePeerSync: vi.fn(() => vi.fn()) }));
vi.mock('@/core/pwa/registerPwa', () => ({ registerPwa: vi.fn() }));

describe('application startup', () => {
  it('starts local storage without registering a worker or watching for peer transfers', async () => {
    const coordinator = createSyncCoordinator({ providers: [] });
    const { result, unmount } = renderHook(() => useAppBoot(coordinator));
    await waitFor(() => expect(result.current.ready).toBe(true));
    unmount();
    expect(registerPwa).not.toHaveBeenCalled();
    expect(startLivePeerSync).not.toHaveBeenCalled();
  });

  it('provides no pairing session without a realtime provider', () => {
    const coordinator = createSyncCoordinator({ providers: [] });
    const { result } = renderHook(usePeerCatchUp, {
      wrapper: ({ children }) => (
        <WriterSyncProvider coordinator={coordinator}>{children}</WriterSyncProvider>
      ),
    });
    expect(result.current).toBeNull();
  });

  it('still starts and stops live transfers with the web configuration', async () => {
    const stopLive = vi.fn();
    vi.mocked(startLivePeerSync).mockReturnValueOnce(stopLive);
    const stop = await startWriterSync(createWriterSyncCoordinator());
    expect(startLivePeerSync).toHaveBeenCalledOnce();
    stop();
    expect(stopLive).toHaveBeenCalledOnce();
  });
});
