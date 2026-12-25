import { type ComponentPropsWithoutRef } from 'react';
import { SlotPrimitive } from './slot.primitives.js';
import { cn } from './cn.js';

type VisuallyHiddenProps = ComponentPropsWithoutRef<'span'> & {
  /** Apply the treatment to the single child element instead of a wrapper. */
  asChild?: boolean;
};

/**
 * Hides content visually while keeping it in the accessibility tree. Forwards
 * standard span attributes, so it can also host an `aria-live` region for
 * screen-reader announcements without a bespoke wrapper.
 */
export const VisuallyHidden = ({
  asChild = false,
  className,
  ...rest
}: VisuallyHiddenProps) => {
  const Comp = asChild ? SlotPrimitive : 'span';
  return <Comp className={cn('sr-only', className)} {...rest} />;
};
