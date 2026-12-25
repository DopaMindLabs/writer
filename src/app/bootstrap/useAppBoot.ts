import { useCallback, useEffect, useState } from 'react';
import type { SyncCoordinator } from 'writer-sync/core';
import { startWriterSync } from '@/lib/writerSyncIntegration/startWriterSync';
import { applyDevBootParams } from '@/app/bootstrap/devBootParams';
import { requestPersistentStorage } from '@/core/pwa/persistentStorage';
import { resetAndReseed } from '@/core/database/seed';

export interface AppBootState {
  ready: boolean;
  error: Error | null;
  resetLocalData: () => void;
}

const toError = (e: unknown): Error =>
  e instanceof Error ? e : new Error(String(e));

/**
 * Drive application boot: start sync for every configured provider, then apply
 * any development/E2E URL parameters. Exposes a ready flag, a boot error, and a
 * `resetLocalData` escape hatch for the boot error screen. The sync session is
 * torn down on unmount.
 */
export const useAppBoot = (
  coordinator?: SyncCoordinator,
  registerPwa?: () => void,
): AppBootState => {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;
    let stopSession: (() => void) | null = null;
    const run = async () => {
      // Only the web entry supplies a service worker. Both apps use local storage.
      registerPwa?.();
      void requestPersistentStorage();
      const stop = await startWriterSync(coordinator);
      // The cleanup may already have run: it fires the moment the effect is torn
      // down, which under StrictMode is while this is still starting, and it had
      // no session to stop. Stopping is therefore this continuation's to do —
      // otherwise the session lives on unreferenced, ingesting alongside its
      // replacement and sending every local frame twice.
      if (cancelled) {
        stop();
        return;
      }
      stopSession = stop;
      await applyDevBootParams();
    };
    run()
      .then(() => {
        if (!cancelled) setReady(true);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(toError(e));
      });
    return () => {
      cancelled = true;
      stopSession?.();
    };
    // Boot runs once: the caller holds the coordinator identity stable.
  }, [coordinator, registerPwa]);

  const resetLocalData = useCallback(() => {
    setReady(false);
    setError(null);
    resetAndReseed()
      .then(() => {
        setReady(true);
      })
      .catch((e: unknown) => {
        setError(toError(e));
      });
  }, []);

  return { ready, error, resetLocalData };
};
