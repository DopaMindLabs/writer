import { useMemo, useRef, type CSSProperties, type RefObject } from 'react';
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer';
import { defineExtension } from 'lexical';
import { RichTextPlugin } from '@lexical/react/LexicalRichTextPlugin';
import { ContentEditable } from '@lexical/react/LexicalContentEditable';
import { CollaborationPlugin } from '@lexical/react/LexicalCollaborationPlugin';
import { LexicalCollaboration } from '@lexical/react/LexicalCollaborationContext';
import { LexicalErrorBoundary } from '@lexical/react/LexicalErrorBoundary';
import { EDITOR_NODES } from './nodes';
import { editorTheme } from './editorTheme';
import { EditorPlugins } from './EditorPlugins';
import { RestoreBridgePlugin } from './plugins/RestoreBridgePlugin';
import { useCoarsePointer } from '@/hooks/useCoarsePointer';
import { useUI } from '@/store/ui';
import { cn } from '@/lib/utils';
import {
  editorFontStack,
  type EditorFont,
  type EditorSize,
} from '@/lib/editorTypography';
import { appLogger } from '@/lib/appLogger';
import type { ProviderFactory } from '@/lib/collab/yjs/providerFactory';
import { NO_FLUSH, type FlushResult } from '@/lib/collab/flush.types';
import type { EditorMode } from './EditorFacade';

interface LexicalEditorProps {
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

export const LexicalEditor = ({
  docId,
  providerFactory,
  username,
  cursorColor,
  cursorsContainerRef,
  onChange,
  mode,
  placeholder = 'Start writing…',
  autoFocus = true,
  locked = false,
  persistedBody,
  wordLimit,
  charLimit,
  font,
  size,
  sizeScale,
  followA11y,
}: LexicalEditorProps) => {
  const baseEditable = mode !== 'read';
  const editable = baseEditable && !locked;
  // On touch, focus raises the keyboard over the page someone came to read.
  const coarsePointer = useCoarsePointer();
  const floatingToolbarEnabled = useUI((s) => s.floatingToolbarEnabled);
  // Bridges the autosave's pending-save flush to the editor handle. Defaults to a
  // no-op so read-only mounts (no AutosavePlugin) simply report no pending edits.
  const flushRef = useRef<() => Promise<FlushResult>>(() => Promise.resolve(NO_FLUSH));

  const surfaceStyle = useMemo<CSSProperties>(
    () => ({
      ['--editor-font-family' as string]: editorFontStack(font),
      ['--editor-size-scale' as string]: String(sizeScale),
    }),
    [font, sizeScale],
  );

  const extension = useMemo(
    () => defineExtension({
      name: 'writer/editor',
      namespace: 'lorem-editor',
      theme: editorTheme,
      editable: baseEditable,
      onError(error: Error) {
        appLogger.error('Lexical error:', error);
      },
      nodes: EDITOR_NODES,
      // Collaboration mode owns the initial state; the CRDT seed provides content.
      $initialEditorState: null,
    }),
    [baseEditable],
  );

  const surfaceClasses = cn(
    'relative mx-auto w-full font-[family-name:var(--editor-font-family)] text-ink',
    mode === 'focus' &&
      'max-w-[68ch] text-[length:calc(1.125rem*var(--editor-size-scale))] leading-[calc(1.7*var(--reading-leading-scale))]',
    mode === 'read' &&
      'max-w-[68ch] text-[length:calc(18px*var(--editor-size-scale))] leading-[calc(1.75*var(--reading-leading-scale))]',
    mode === 'write' &&
      'max-w-[68ch] text-[length:calc(17px*var(--editor-size-scale))] leading-[calc(1.6*var(--reading-leading-scale))]',
  );

  return (
    <LexicalExtensionComposer extension={extension} contentEditable={null}>
      <LexicalCollaboration>
        <div
          className={surfaceClasses}
          data-editor-font={font}
          data-editor-size={size}
          data-editor-follows-a11y={followA11y ? 'true' : 'false'}
          style={surfaceStyle}
        >
          <RichTextPlugin
            contentEditable={
              <ContentEditable
                className={cn(
                  'min-h-[60vh] outline-none',
                  mode === 'read' && 'caret-transparent',
                )}
                data-testid="document-body"
                aria-label="Document body"
                autoFocus={autoFocus && editable && !coarsePointer}
                readOnly={!editable}
              />
            }
            placeholder={
              editable ? (
                <div className="pointer-events-none absolute left-0 top-0 select-none text-ink-4">
                  {placeholder}
                </div>
              ) : null
            }
            ErrorBoundary={LexicalErrorBoundary}
          />
          <CollaborationPlugin
            id={docId}
            providerFactory={providerFactory}
            shouldBootstrap={false}
            username={username}
            cursorColor={cursorColor}
            cursorsContainerRef={cursorsContainerRef}
          />
          <RestoreBridgePlugin docId={docId} flushRef={flushRef} />
          <EditorPlugins
            onChange={onChange}
            editable={editable}
            floatingToolbarEnabled={floatingToolbarEnabled}
            flushRef={flushRef}
            persistedBody={persistedBody}
            wordLimit={wordLimit}
            charLimit={charLimit}
          />
        </div>
      </LexicalCollaboration>
    </LexicalExtensionComposer>
  );
};
