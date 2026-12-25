import { useMemo } from 'react';
import {
  getTemplate,
  type TemplateSection as TemplateSectionDef,
} from '@/features/templates/data';
import type { Space } from '@/core/database/schema';

export const useTopTemplateMap = (
  space: Space | undefined,
): Map<string, TemplateSectionDef> => {
  const templateDef = space ? getTemplate(space.template) : undefined;
  return useMemo(() => {
    const m = new Map<string, TemplateSectionDef>();
    for (const s of templateDef?.sections ?? []) m.set(s.label, s);
    return m;
  }, [templateDef]);
};
