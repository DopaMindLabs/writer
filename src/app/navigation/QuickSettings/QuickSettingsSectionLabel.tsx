import type { ReactNode } from 'react';
import { SectionLabel as UISectionLabel } from '@dopamindlabs/writer-ui/SectionLabel';

interface SectionLabelProps {
  children: ReactNode;
  testId?: string;
}

/**
 * The group heading in Quick Settings ("Appearance", "Writing",
 * "More"). A thin adapter over the shared `ui/SectionLabel` that adds the
 * popover's row padding — so the caption style comes from one recipe, not a
 * hand-rolled class string.
 */
export const SectionLabel = ({ children, testId }: SectionLabelProps) => (
  <UISectionLabel
    data-testid={testId}
    className="px-4 pb-1.5 pt-2.5"
  >
    {children}
  </UISectionLabel>
);
