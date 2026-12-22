import { useEffect, useState } from 'react';
import type { LexicalEditor } from 'lexical';
import { readActiveFormats, type ActiveFormats } from '@/editor/formatting';

/** The formats at the caret, kept current as the person types and moves it. */
export const useActiveFormats = (editor: LexicalEditor): ActiveFormats => {
  const [formats, setFormats] = useState(() => readActiveFormats(editor));

  useEffect(
    () => editor.registerUpdateListener(() => { setFormats(readActiveFormats(editor)); }),
    [editor],
  );

  return formats;
};
