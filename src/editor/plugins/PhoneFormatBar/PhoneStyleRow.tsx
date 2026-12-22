import { useTranslation } from 'react-i18next';
import type { BlockType } from '@/editor/formatting';
import { cn } from '@/lib/utils';
import { FormatBarButton } from './FormatBarButton';

/** Each name is set in the style it applies. */
const STYLES: { id: BlockType; look: string }[] = [
  { id: 'paragraph', look: 'font-serif text-[17px]' },
  { id: 'h1', look: 'font-serif text-[22px]' },
  { id: 'h2', look: 'font-serif text-[19px]' },
  { id: 'h3', look: 'font-serif text-[17px] font-medium' },
  { id: 'quote', look: 'font-serif text-[17px] italic' },
  { id: 'bullet', look: 'text-[16px]' },
  { id: 'number', look: 'text-[16px]' },
];

interface PhoneStyleRowProps {
  active: BlockType;
  onPick: (style: BlockType) => void;
}

export const PhoneStyleRow = ({ active, onPick }: PhoneStyleRowProps) => {
  const { t } = useTranslation('chrome');
  return (
    <div
      role="group"
      aria-label={t('formatBar.styles')}
      data-testid="phone-style-row"
      className="flex h-[52px] items-center gap-1 overflow-x-auto border-b border-rule-s px-2"
    >
      {STYLES.map(({ id, look }) => (
        <FormatBarButton
          key={id}
          label={t(`formatBar.style.${id}`)}
          pressed={active === id}
          onPress={() => { onPick(id); }}
          className={cn('whitespace-nowrap px-3', look)}
          data-testid={`format-bar-style-${id}`}
        >
          {t(`formatBar.style.${id}`)}
        </FormatBarButton>
      ))}
    </div>
  );
};
