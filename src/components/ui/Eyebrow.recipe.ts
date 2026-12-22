import { cva, type VariantProps } from '@/components/libs/variants';

/**
 * The caption voice: Geist, 12 px, tight leading. Shared by `Eyebrow` (above
 * titled blocks) and `SectionLabel` (menu / settings group headings), and by
 * `DropdownMenuLabel`, so every caption is one recipe rather than a
 * hand-rolled variant per surface.
 */
export const eyebrowRecipe = cva(
  'font-sans text-[12px] leading-none',
  {
    variants: {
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
    defaultVariants: { tone: 'ink3' },
  },
);

export type EyebrowVariantProps = VariantProps<typeof eyebrowRecipe>;
