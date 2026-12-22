import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from '@/components/libs/variants';
import { cn } from '@/lib/utils';
import { Icon } from './icon';
import { STATUS_ICON, STATUS_ICON_TONE, type StatusKind } from './statusRole';

const statusGlyphRecipe = cva('inline-flex items-center gap-1.5', {
  variants: {
    kind: {
      error: 'text-danger',
      warning: 'text-warning',
      success: 'text-success',
      info: 'text-info',
    },
    size: {
      caption: 'font-sans text-[12px]',
      label: 'font-sans text-[13px] font-medium',
    },
  },
  defaultVariants: { kind: 'info', size: 'caption' },
});

export interface StatusGlyphProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof statusGlyphRecipe> {
  kind?: StatusKind;
}

export const StatusGlyph = forwardRef<HTMLSpanElement, StatusGlyphProps>(
  ({ kind = 'info', size, className, children, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(statusGlyphRecipe({ kind, size }), className)}
      {...props}
    >
      <Icon icon={STATUS_ICON[kind]} size="xs" className={STATUS_ICON_TONE[kind]} />
      <span>{children}</span>
    </span>
  ),
);
StatusGlyph.displayName = 'StatusGlyph';
