import { cva, type VariantProps } from '@/components/libs/variants';

export const buttonRecipe = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none font-sans font-medium tracking-[0.01em] transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      kind: {
        primary: 'bg-ink text-paper hover:bg-ink-2',
        secondary: 'border border-ink bg-transparent text-ink hover:bg-paper-2',
        ghost:
          'border-b border-ink bg-transparent px-0 text-ink hover:text-ink-2',
        dangerous: 'bg-ink text-paper hover:bg-ink-2',
        // Unstyled: no surface of its own — the base reset (focus ring, disabled
        // handling) only. For bespoke inline triggers that own their layout and
        // type via className; pair with `size: 'none'`.
        bare: '',
      },
      size: {
        xs: 'h-7 px-3 text-[10px] max-md:h-11 max-md:text-[15px]',
        sm: 'h-7 px-3 text-xs max-md:h-11 max-md:text-[15px]',
        md: 'h-9 px-4 text-[13px] max-md:h-11 max-md:text-[15px]',
        lg: 'h-11 px-[22px] text-sm max-md:text-[15px]',
        // No box: caller sizes it via className (used with `kind: 'bare'`).
        none: '',
      },
    },
    compoundVariants: [
      { kind: 'ghost', size: 'xs', class: 'h-auto px-0 pb-[2px] text-[10px]' },
      { kind: 'ghost', size: 'sm', class: 'h-auto px-0 pb-[2px] text-xs' },
      { kind: 'ghost', size: 'md', class: 'h-auto px-0 pb-[2px] text-[13px]' },
      { kind: 'ghost', size: 'lg', class: 'h-auto px-0 pb-[2px] text-sm' },
    ],
    defaultVariants: { kind: 'primary', size: 'md' },
  },
);

export type ButtonKind = NonNullable<VariantProps<typeof buttonRecipe>['kind']>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonRecipe>['size']>;
