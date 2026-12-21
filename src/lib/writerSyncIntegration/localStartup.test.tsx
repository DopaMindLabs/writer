import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createSyncCoordinator } from 'writer-sync/core';
import { useAppBoot } from '@/hooks/useAppBoot';
import { registerPwa } from '@/lib/pwa/registerPwa';
import { startLivePeerSync } from './livePeerSync';
import { usePeerCatchUp } from './peerCatchUpContext';
import { WriterSyncProvider } from './WriterSyncProvider';
import { startWriterSync } from './startWriterSync';
import { peerOnlySyncConfiguration, P2P_PROVIDER_ID } from './writerSyncConfiguration';
import { createWriterSyncCoordinator } from './createWriterSyncCoordinator';

vi.mock('./livePeerSync', () => ({ startLivePeerSync: vi.fn(() => vi.fn()) }));
vi.mock('@/lib/pwa/registerPwa', () => ({ registerPwa: vi.fn() }));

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

  it('can run live transfers and pairing with no cloud provider or service worker', async () => {
    const coordinator = createWriterSyncCoordinator(peerOnlySyncConfiguration());
    expect(coordinator.providersWith('durableSync')).toEqual([]);
    expect(coordinator.providersWith('realtime').map((provider) => provider.id)).toEqual([P2P_PROVIDER_ID]);
    const stopLive = vi.fn();
    vi.mocked(startLivePeerSync).mockReturnValueOnce(stopLive);
    const { result, unmount } = renderHook(() => ({
      boot: useAppBoot(coordinator), pairing: usePeerCatchUp(),
    }), {
      wrapper: ({ children }) => (
        <WriterSyncProvider coordinator={coordinator}>{children}</WriterSyncProvider>
      ),
    });
    await waitFor(() => expect(result.current.boot.ready).toBe(true));
    expect(result.current.pairing).not.toBeNull();
    expect(registerPwa).not.toHaveBeenCalled();
    unmount();
    expect(stopLive).toHaveBeenCalledOnce();
    vi.mocked(startLivePeerSync).mockClear();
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
