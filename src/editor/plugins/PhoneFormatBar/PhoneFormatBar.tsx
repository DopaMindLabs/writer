import { useState } from 'react';
import { UNDO_COMMAND, type LexicalEditor } from 'lexical';
import { useTranslation } from 'react-i18next';
import { Bold, Italic, KeyboardOff, List, Quote, Undo2 } from '@/components/libs/icons';
import { setBlockStyle, toggleInlineFormat, toggleList } from '@/editor/formatting';
import { FormatBarButton } from './FormatBarButton';
import { PhoneStyleRow } from './PhoneStyleRow';
import { useActiveFormats } from './useActiveFormats';

interface PhoneFormatBarProps {
  editor: LexicalEditor;
  onCite: () => void;
}

export const PhoneFormatBar = ({ editor, onCite }: PhoneFormatBarProps) => {
  const { t } = useTranslation('chrome');
  const [stylesOpen, setStylesOpen] = useState(false);
  const { block, bold, italic } = useActiveFormats(editor);

  return (
    <div
      role="toolbar"
      aria-label={t('formatBar.label')}
      data-testid="phone-format-bar"
      className="shrink-0 border-t border-rule bg-paper"
    >
      {stylesOpen && (
        <PhoneStyleRow active={block} onPick={(style) => { setBlockStyle(editor, style); }} />
      )}
      <div className="flex h-[52px] items-center gap-0.5 px-1">
        <FormatBarButton
          label={t('formatBar.styles')}
          pressed={stylesOpen}
          onPress={() => { setStylesOpen((open) => !open); }}
          className="font-serif text-[19px]"
          data-testid="format-bar-styles"
        >
          Aa
        </FormatBarButton>
        <FormatBarButton label={t('formatBar.bold')} pressed={bold} onPress={() => { toggleInlineFormat(editor, 'bold'); }} data-testid="format-bar-bold">
          <Bold aria-hidden />
        </FormatBarButton>
        <FormatBarButton label={t('formatBar.italic')} pressed={italic} onPress={() => { toggleInlineFormat(editor, 'italic'); }} data-testid="format-bar-italic">
          <Italic aria-hidden />
        </FormatBarButton>
        <FormatBarButton label={t('formatBar.list')} pressed={block === 'bullet'} onPress={() => { toggleList(editor, 'bullet'); }} data-testid="format-bar-list">
          <List aria-hidden />
        </FormatBarButton>
        <FormatBarButton label={t('formatBar.cite')} onPress={onCite} data-testid="format-bar-cite">
          <Quote aria-hidden />
        </FormatBarButton>
        <span className="flex-1" />
        <FormatBarButton label={t('formatBar.undo')} onPress={() => { editor.dispatchCommand(UNDO_COMMAND, undefined); }} data-testid="format-bar-undo">
          <Undo2 aria-hidden />
        </FormatBarButton>
        <FormatBarButton label={t('formatBar.hideKeyboard')} onPress={() => { editor.blur(); }} data-testid="format-bar-hide">
          <KeyboardOff aria-hidden />
        </FormatBarButton>
      </div>
    </div>
  );
};
