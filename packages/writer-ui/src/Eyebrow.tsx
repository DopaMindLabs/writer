import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from './cn.js';
import { eyebrowRecipe, type EyebrowVariantProps } from './Eyebrow.recipe.js';
import { SlotPrimitive } from './slot.primitives.js';

export interface EyebrowProps
  extends HTMLAttributes<HTMLDivElement>,
    EyebrowVariantProps {
  asChild?: boolean;
}

export const Eyebrow = forwardRef<HTMLDivElement, EyebrowProps>(
  ({ className, size, tone, asChild = false, ...props }, ref) => {
    const Comp = asChild ? SlotPrimitive : 'div';
    return (
      <Comp
        ref={ref}
        className={cn(eyebrowRecipe({ size, tone }), className)}
        {...props}
      />
    );
  },
);
Eyebrow.displayName = 'Eyebrow';
