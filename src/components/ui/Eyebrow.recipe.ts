import { cva, type VariantProps } from '@/components/libs/variants';

// Keep the compact mono sizes for existing callers. The 12 px caption is
// shared by paper tools, folder rows, the sidebar and Split.
const compact = 'font-mono tracking-[0.11em] leading-none';
export const eyebrowRecipe = cva(
  '',
  {
    variants: {
      size: {
        9: compact + ' text-[9px]',
        10: compact + ' text-[10px]',
        11: compact + ' text-[11px]',
        12: 'font-sans text-xs leading-4 tracking-normal',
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
