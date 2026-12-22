import { useContext, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';
import { useKeyboardDismissed } from '@/hooks/useKeyboardDismissed';
import { useUI } from '@/store/ui';
import { insertPlainText } from '@/editor/formatting';
import { FormatBarSlotContext, type FormatBarSlot } from './FormatBarSlotContext';
import { PhoneCitePicker } from './PhoneCitePicker';
import { PhoneFormatBar } from './PhoneFormatBar';
import { useEditorFocused } from './useEditorFocused';

/** Docks the formatting bar above the keyboard while a finger-driven editor has focus. */
const PhoneFormatBarPluginImpl = ({ slot }: { slot: FormatBarSlot }) => {
  const [editor] = useLexicalComposerContext();
  const focused = useEditorFocused(editor);
  const [citing, setCiting] = useState(false);
  const setFormatBarOpen = useUI((s) => s.setFormatBarOpen);
  const open = focused || citing;

  useKeyboardDismissed(() => { if (!citing) editor.blur(); });

  useEffect(() => {
    setFormatBarOpen(open);
    return () => { setFormatBarOpen(false); };
  }, [open, setFormatBarOpen]);

  if (!slot.host) return null;
  return (
    <>
      {open &&
        createPortal(
          <PhoneFormatBar editor={editor} onCite={() => { setCiting(true); }} />,
          slot.host,
        )}
      <PhoneCitePicker
        spaceId={slot.spaceId}
        open={citing}
        onOpenChange={setCiting}
        onPick={(text) => { insertPlainText(editor, text); }}
        onClosed={() => { editor.focus(); }}
      />
    </>
  );
};

export const PhoneFormatBarPlugin = () => {
  const slot = useContext(FormatBarSlotContext);
  const coarse = useCoarsePointer();
  if (!coarse || !slot) return null;
  return <PhoneFormatBarPluginImpl slot={slot} />;
};
