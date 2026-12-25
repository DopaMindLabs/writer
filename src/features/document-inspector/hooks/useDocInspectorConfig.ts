import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/core/database/db';
import type { DocInspectorConfig } from '@/core/database/schema';
import {
  DEFAULT_GLOBAL_CONFIG,
  GLOBAL_INSPECTOR_ID,
  resolveAll,
} from '@/features/document-inspector/utils/config';
import type { InspectorToggleKey } from '@/features/document-inspector/utils/features';

export const useGlobalInspectorConfig = (): DocInspectorConfig =>
  useLiveQuery(() => db.docInspectorConfigs.get(GLOBAL_INSPECTOR_ID), []) ??
  DEFAULT_GLOBAL_CONFIG;

export interface EffectiveInspectorConfig {
  effective: Record<InspectorToggleKey, boolean>;
  own: DocInspectorConfig | null;
  global: DocInspectorConfig;
}

const FALLBACK: EffectiveInspectorConfig = {
  effective: resolveAll(DEFAULT_GLOBAL_CONFIG, null),
  own: null,
  global: DEFAULT_GLOBAL_CONFIG,
};

export const useEffectiveInspectorConfig = (
  spaceId: string | null | undefined,
): EffectiveInspectorConfig =>
  useLiveQuery(
    async () => {
      const global =
        (await db.docInspectorConfigs.get(GLOBAL_INSPECTOR_ID)) ??
        DEFAULT_GLOBAL_CONFIG;
      const own = spaceId
        ? ((await db.docInspectorConfigs.get(spaceId)) ?? null)
        : null;
      return { effective: resolveAll(global, own), own, global };
    },
    [spaceId],
  ) ?? FALLBACK;
