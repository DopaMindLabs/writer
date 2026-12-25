import { useEffect, type RefObject } from 'react';
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext';
import { registerEditorHandle } from '@/core/collaboration/editorRegistry';
import { collabStore } from '@/core/collaboration/collabStore';
import type { FlushResult } from '@/core/collaboration/flush.types';

interface RestoreBridgePluginProps {
  docId: string;
  /** The live autosave's flush, so the handle can settle pending edits on demand. */
  flushRef: RefObject<() => Promise<FlushResult>>;
}

/**
 * Registers this mounted editor with the {@link registerEditorHandle} registry so
 * revision and backup restores can replace its content through the live editor.
 * The `setEditorState` update is untagged, so it flows through the Yjs binding's
 * root full-diff branch and is persisted and broadcast like any local edit. The
 * handle also carries the live autosave's `flush`, so cloud reconciliation can
 * settle pending edits before deciding whether the row body is a remote pull.
 */
export const RestoreBridgePlugin = ({
  docId,
  flushRef,
}: RestoreBridgePluginProps) => {
  const [editor] = useLexicalComposerContext();
  useEffect(() => {
    return registerEditorHandle(docId, {
      restoreBody: async (serialized) => {
        editor.setEditorState(editor.parseEditorState(serialized));
        // Flush the swapped state into the Yjs binding synchronously (the same
        // pattern the CRDT seed uses), so the resulting docUpdates append is
        // issued before we await it — no timeout, a real acknowledgement.
        editor.update(() => undefined, { discrete: true });
        // Resolve only once that append has reached the durable log, so a caller
        // (cloud reconciliation) records success for a write that truly landed.
        await collabStore.whenPersisted(docId);
      },
      flush: () => flushRef.current(),
    });
  }, [editor, docId, flushRef]);
  return null;
};
