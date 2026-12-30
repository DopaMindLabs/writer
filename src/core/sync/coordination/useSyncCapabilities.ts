import { useContext } from 'react';
import type { SyncCapability } from 'writer-sync/core';
import { type Capability, SyncCoordinatorContext } from './syncCoordinatorContext';

/**
 * Every provider's `capability`, for surfaces that aggregate across all
 * configured providers without collapsing to one. Empty outside a provider or
 * when none offers it.
 */
export const useSyncCapabilities = <C extends SyncCapability>(
  capability: C,
): Capability<C>[] => {
  const coordinator = useContext(SyncCoordinatorContext);
  return coordinator?.capabilities(capability) ?? [];
};
