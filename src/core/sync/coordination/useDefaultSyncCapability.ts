import { useContext } from 'react';
import type { SyncCapability } from 'writer-sync/core';
import { hasCapability } from 'writer-sync/core';
import { type Capability, SyncCoordinatorContext } from './syncCoordinatorContext';

/**
 * The `capability` on the application's *default* provider, or `undefined` when
 * configuration names no default, the default does not offer it, or the tree is
 * outside a provider. Callers must handle the absence: a surface that needs a
 * capability degrades rather than assumes one is configured.
 */
export const useDefaultSyncCapability = <C extends SyncCapability>(
  capability: C,
): Capability<C> | undefined => {
  const coordinator = useContext(SyncCoordinatorContext);
  const provider = coordinator?.defaultProvider();
  if (!provider || !hasCapability(provider, capability)) return undefined;
  return provider[capability];
};
