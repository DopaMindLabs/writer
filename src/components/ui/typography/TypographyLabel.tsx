import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';
import { SlotPrimitive } from '@/components/ui/slot.primitives';

const LABEL_CLASS = 'font-sans text-[12px] text-ink-3';

export interface TypographyLabelProps
  extends HTMLAttributes<HTMLElement> {
  asChild?: boolean;
}

export const TypographyLabel = forwardRef<
  HTMLParagraphElement,
  TypographyLabelProps
>(
  ({ className, asChild = false, ...props }, ref) => {
    const Comp = asChild ? SlotPrimitive : 'p';
    return (
      <Comp
        ref={ref}
        className={cn(LABEL_CLASS, className)}
        {...props}
      />
    );
  },
);
TypographyLabel.displayName = 'TypographyLabel';
