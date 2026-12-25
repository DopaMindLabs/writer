import { forwardRef, type HTMLAttributes } from 'react';
import { cva, type VariantProps } from '../variants.js';
import { cn } from '../cn.js';
import { SlotPrimitive } from '../slot.primitives.js';

const typographyLabelVariants = cva('font-mono text-ink-3', {
  variants: {
    variant: {
      default: 'text-[10px] tracking-[0.08em]',
      wide: 'text-[10px] tracking-wider',
      xs: 'text-xs tracking-wider',
    },
  },
  defaultVariants: { variant: 'default' },
});

export interface TypographyLabelProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyLabelVariants> {
  asChild?: boolean;
}

export const TypographyLabel = forwardRef<
  HTMLParagraphElement,
  TypographyLabelProps
>(
  ({ className, variant, asChild = false, ...props }, ref) => {
    const Comp = asChild ? SlotPrimitive : 'p';
    return (
      <Comp
        ref={ref}
        className={cn(typographyLabelVariants({ variant }), className)}
        {...props}
      />
    );
  },
);
TypographyLabel.displayName = 'TypographyLabel';
