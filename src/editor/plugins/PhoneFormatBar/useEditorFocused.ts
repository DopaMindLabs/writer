import { useEffect, useState } from 'react';
import {
  BLUR_COMMAND,
  COMMAND_PRIORITY_LOW,
  FOCUS_COMMAND,
  type LexicalEditor,
} from 'lexical';
import { mergeRegister } from '@lexical/utils';

/** Whether the editor's own text has focus, i.e. the keyboard types into it. */
export const useEditorFocused = (editor: LexicalEditor): boolean => {
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const root = editor.getRootElement();
    setFocused(root !== null && root === document.activeElement);
    const track = (next: boolean) => () => {
      setFocused(next);
      return false;
    };
    return mergeRegister(
      editor.registerCommand(FOCUS_COMMAND, track(true), COMMAND_PRIORITY_LOW),
      editor.registerCommand(BLUR_COMMAND, track(false), COMMAND_PRIORITY_LOW),
    );
  }, [editor]);

  return focused;
};
