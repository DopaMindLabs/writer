import { cva, type VariantProps } from '@/components/libs/variants';

/**
 * The mono micro-label voice — tracked, tight leading. Shared by
 * `Eyebrow` (above titled blocks) and `SectionLabel` (menu / settings group
 * headings), and by `DropdownMenuLabel`, so every mono micro-label is one
 * recipe rather than a hand-rolled variant per surface. Phones read it at 13 px
 * in the sans face, where the mono sizes are too small to make out.
 */
export const eyebrowRecipe = cva(
  'font-mono tracking-[0.11em] leading-none max-md:font-sans max-md:text-[13px] max-md:tracking-normal',
  {
    variants: {
      size: {
        9: 'text-[9px]',
        10: 'text-[10px]',
        11: 'text-[11px]',
      },
      tone: {
        ink: 'text-ink',
        ink2: 'text-ink-2',
        ink3: 'text-ink-3',
        ink4: 'text-ink-4',
        paper: 'text-paper',
        /**
         * Take the colour from the surrounding element instead of naming one.
         * For labels whose colour is owned by a parent state — a tab that is
         * active or not, a row that is hovered — where naming a tone here
         * would override the state it is meant to express.
         */
        inherit: '',
      },
    },
    defaultVariants: { size: 10, tone: 'ink3' },
  },
);

export type EyebrowVariantProps = VariantProps<typeof eyebrowRecipe>;
