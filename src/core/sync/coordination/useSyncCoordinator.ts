import { useContext } from 'react';
import type { SyncCoordinator } from 'writer-sync/core';
import { SyncCoordinatorContext } from './syncCoordinatorContext';

export const useSyncCoordinator = (): SyncCoordinator => {
  const coordinator = useContext(SyncCoordinatorContext);
  if (!coordinator) {
    throw new Error('useSyncCoordinator must be used inside <WriterSyncProvider>');
  }
  return coordinator;
};
