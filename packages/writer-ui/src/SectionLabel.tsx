import { forwardRef } from 'react';
import { Eyebrow, type EyebrowProps } from './Eyebrow.js';

export interface SectionLabelProps
  extends Omit<EyebrowProps, 'tone'> {
  tone?: 'ink3' | 'ink4';
}

/**
 * The one caption heading for a group of rows — the "Appearance" /
 * "Writing" labels in Quick Settings, the group eyebrows in menus and the
 * settings nav. A named specialisation of `Eyebrow` (same recipe), so every
 * section label reads identically instead of being hand-rolled per surface.
 */
export const SectionLabel = forwardRef<HTMLDivElement, SectionLabelProps>(
  ({ tone = 'ink3', ...props }, ref) => (
    <Eyebrow ref={ref} tone={tone} {...props} />
  ),
);
SectionLabel.displayName = 'SectionLabel';
