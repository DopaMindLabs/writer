import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { type VariantProps } from './variants.js';
import { cn } from './cn.js';
import { buttonRecipe } from './Button.recipe.js';
import { SlotPrimitive } from './slot.primitives.js';

export type { ButtonKind, ButtonSize } from './Button.recipe.js';

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonRecipe> {
  asChild?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, kind, size, asChild = false, type, ...props }, ref) => {
    const Comp = asChild ? SlotPrimitive : 'button';
    return (
      <Comp
        ref={ref}
        type={asChild ? undefined : (type ?? 'button')}
        className={cn(buttonRecipe({ kind, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
