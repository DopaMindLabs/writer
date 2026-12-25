import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

export const EDIT_INPUT_CLS =
  'w-full rounded-sm border border-rule bg-paper px-2 py-1 text-[13px] text-ink outline-none focus:border-ink';

export const EDIT_LABEL_CLS = cn(
  eyebrowRecipe({ tone: 'inherit' }),
  'flex flex-col gap-1',
);
