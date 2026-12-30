import type { RefObject } from 'react';
import type { ProviderFactory } from '@/core/collaboration/yjs/makeProviderFactory';
import { LexicalEditor } from './LexicalEditor';
import type { EditorFont, EditorSize } from '@/editor/theme/editorTypography';

export type EditorMode = 'write' | 'focus' | 'read';

export interface EditorProps {
  docId: string;
  providerFactory: ProviderFactory;
  username: string;
  cursorColor: string;
  cursorsContainerRef: RefObject<HTMLElement | null>;
  onChange: (serialized: string) => Promise<void>;
  mode: EditorMode;
  placeholder?: string;
  autoFocus?: boolean;
  locked?: boolean;
  persistedBody?: string;
  wordLimit?: number;
  charLimit?: number;
  font: EditorFont;
  size: EditorSize;
  sizeScale: number;
  followA11y: boolean;
}

export const Editor = (props: EditorProps) => {
  return <LexicalEditor {...props} />;
};
