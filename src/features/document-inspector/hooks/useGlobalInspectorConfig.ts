import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import type { DocInspectorConfig } from '@/core/database/schema';
import {
  DEFAULT_GLOBAL_CONFIG,
  GLOBAL_INSPECTOR_ID,
} from '@/features/document-inspector/utils/config';

export const useGlobalInspectorConfig = (): DocInspectorConfig =>
  useLiveQuery(() => db.docInspectorConfigs.get(GLOBAL_INSPECTOR_ID), []) ??
  DEFAULT_GLOBAL_CONFIG;
