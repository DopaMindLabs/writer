import { createContext } from 'react';
import type { SyncCoordinator } from 'writer-sync/core';
import type { SyncCapability, SyncProvider } from 'writer-sync/core';

/** One provider narrowed to definitely offer `C`; `[C]` is that capability. */
type WithCapability<C extends SyncCapability> = SyncProvider &
  Required<Pick<SyncProvider, C>>;

export type Capability<C extends SyncCapability> = WithCapability<C>[C];

/**
 * Makes the sync coordinator reachable from the UI, so components consume
 * capabilities rather than importing a backend. Nothing under `src/components`
 * or `src/hooks` should import a provider implementation — or the cloud facade
 * behind it — directly.
 */
export const SyncCoordinatorContext = createContext<SyncCoordinator | null>(null);
