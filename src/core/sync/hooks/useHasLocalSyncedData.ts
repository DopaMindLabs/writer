import { useLiveQuery } from 'dexie-react-hooks';
import { hasLocalSyncedData } from '@/core/cloud/escrowReconcile';

/** Reactively whether any synced table holds content on this device. */
export const useHasLocalSyncedData = (): boolean =>
  useLiveQuery(() => hasLocalSyncedData(), [], false);
