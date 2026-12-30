import { useContext } from 'react';
import type { SyncCapability, SyncProviderInstanceId } from 'writer-sync/core';
import { type Capability, SyncCoordinatorContext } from './syncCoordinatorContext';

/**
 * The `capability` on one *named* provider instance, or `undefined` when the
 * instance is unknown, does not offer it, or the tree is outside a provider (how
 * a fully injected component renders in a test or story). Explicit selection by
 * id — never "the first capable provider".
 */
export const useSyncCapability = <C extends SyncCapability>(
  providerInstanceId: SyncProviderInstanceId,
  capability: C,
): Capability<C> | undefined => {
  const coordinator = useContext(SyncCoordinatorContext);
  return coordinator?.capability(providerInstanceId, capability);
};
