import { forwardRef } from 'react';
import type { BlockType } from '@/editor/commands/formatting';
import {
  BoldIcon,
  FormattingToolbar,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  Heading4Icon,
  ItalicIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
} from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';

const headings = [
  { level: 'h1', icon: Heading1Icon },
  { level: 'h2', icon: Heading2Icon },
  { level: 'h3', icon: Heading3Icon },
  { level: 'h4', icon: Heading4Icon },
] as const;

export interface FloatingToolbarProps {
  block: BlockType;
  bold: boolean;
  italic: boolean;
  onHeading: (level: 'h1' | 'h2' | 'h3' | 'h4') => void;
  onList: (kind: 'bullet' | 'number') => void;
  onQuote: () => void;
  onBold: () => void;
  onItalic: () => void;
  style: React.CSSProperties;
}

export const FloatingToolbar = forwardRef<HTMLDivElement, FloatingToolbarProps>(
  (
    { block, bold, italic, onHeading, onList, onQuote, onBold, onItalic, style },
    ref,
  ) => {
    const { t } = useTranslation('chrome');
    const headingButtons = headings.map(({ level, icon }, index) => ({
      icon,
      ariaLabel: t('formatting.heading', { level: index + 1 }),
      active: block === level,
      onPress: () => { onHeading(level); },
    }));

    return (
      <FormattingToolbar
        ref={ref}
        label={t('formatting.label')}
        style={style}
        groups={[
          headingButtons,
          [
            { icon: ListIcon, ariaLabel: t('formatting.bullets'), active: block === 'bullet', onPress: () => { onList('bullet'); } },
            { icon: ListOrderedIcon, ariaLabel: t('formatting.numbers'), active: block === 'number', onPress: () => { onList('number'); } },
            { icon: QuoteIcon, ariaLabel: t('formatting.quote'), active: block === 'quote', onPress: onQuote },
          ],
          [
            { icon: BoldIcon, ariaLabel: t('formatting.bold'), active: bold, onPress: onBold },
            { icon: ItalicIcon, ariaLabel: t('formatting.italic'), active: italic, onPress: onItalic },
          ],
        ]}
      />
    );
  },
);
FloatingToolbar.displayName = 'FloatingToolbar';
