import { forwardRef } from 'react';
import type { BlockType } from '@/editor/commands/formatting';
import { FormattingToolbar } from '@dopamindlabs/writer-ui/FormattingToolbar';
import { useTranslation } from 'react-i18next';

const headings = ['h1', 'h2', 'h3', 'h4'] as const;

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
    const headingButtons = headings.map((level, index) => ({
      icon: level,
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
            { icon: 'bullet', ariaLabel: t('formatting.bullets'), active: block === 'bullet', onPress: () => { onList('bullet'); } },
            { icon: 'number', ariaLabel: t('formatting.numbers'), active: block === 'number', onPress: () => { onList('number'); } },
            { icon: 'quote', ariaLabel: t('formatting.quote'), active: block === 'quote', onPress: onQuote },
          ],
          [
            { icon: 'bold', ariaLabel: t('formatting.bold'), active: bold, onPress: onBold },
            { icon: 'italic', ariaLabel: t('formatting.italic'), active: italic, onPress: onItalic },
          ],
        ]}
      />
    );
  },
);
FloatingToolbar.displayName = 'FloatingToolbar';
