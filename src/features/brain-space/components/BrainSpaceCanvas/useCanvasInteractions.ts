import {
  useCallback,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { db } from '@/core/database/db';
import { newId } from '@/shared/utils/newId';
import type { PrincipalId } from 'writer-sync/core';
import { currentPrincipal, newEntityMetadata } from '@/core/sync/metadata/writerEntityMetadata';
import { useUI } from '@/core/state/ui';
import { getNoteType } from '@/features/brain-space/data/note-types';
import { NoteKind, NoteLayout, NoteState, type Note } from '@/core/database/schema';

const DEFAULT_W = 184;

const DEFAULT_H = 80;

const IMAGE_DEFAULT_W = 240;

const IMAGE_DEFAULT_H = 200;

const viewportOrigin = (scroller: HTMLDivElement | null) => ({
  l: scroller ? Math.round(scroller.scrollLeft) : 0,
  t: scroller ? Math.round(scroller.scrollTop) : 0,
});

interface BuildNoteArgs {
  spaceId: string;
  kind: NoteKind;
  noteCount: number;
  origin: { l: number; t: number };
  principal: PrincipalId;
}

const buildNote = (args: BuildNoteArgs): Note => {
  const { spaceId, kind, noteCount, origin, principal } = args;
  const jitter = (noteCount * 24) % 240;
  const type = getNoteType(kind);
  const isImage = type.layout === NoteLayout.Image;
  return {
    // A note's access scope is the space it lives in.
    ...newEntityMetadata(spaceId, principal),
    id: newId(),
    spaceId,
    l: origin.l + 24 + jitter,
    t: origin.t + 24 + jitter,
    w: isImage ? IMAGE_DEFAULT_W : DEFAULT_W,
    h: isImage ? IMAGE_DEFAULT_H : DEFAULT_H,
    kind,
    state: NoteState.User,
    body: '',
    createdAt: Date.now(),
    typeVersion: type.version,
  };
};

export const useCanvasInteractions = (
  spaceId: string,
  noteCount: number,
  scrollRef: RefObject<HTMLDivElement | null>,
) => {
  const focusNote = useUI((s) => s.focusNote);
  const [pendingFrom, setPendingFrom] = useState<string | null>(null);

  const addNote = useCallback(
    async (kind: NoteKind) => {
      const note = buildNote({
        spaceId,
        kind,
        noteCount,
        origin: viewportOrigin(scrollRef.current),
        principal: await currentPrincipal(),
      });
      await db.notes.add(note);
      focusNote(note.id);
    },
    [spaceId, noteCount, focusNote, scrollRef],
  );

  const handlePick = useCallback(
    async (id: string, e: ReactPointerEvent<HTMLDivElement>) => {
      if (e.shiftKey) {
        if (pendingFrom === null) {
          setPendingFrom(id);
        } else if (pendingFrom !== id) {
          await db.connections.add({
            ...newEntityMetadata(spaceId, await currentPrincipal()),
            id: newId(),
            spaceId,
            fromNoteId: pendingFrom,
            toNoteId: id,
            createdAt: Date.now(),
          });
          setPendingFrom(null);
        } else {
          setPendingFrom(null);
        }
        return;
      }
      focusNote(id);
    },
    [pendingFrom, spaceId, focusNote],
  );

  const onBackgroundPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('[data-testid^="brain-note-"]')) return;
    focusNote(null);
    setPendingFrom(null);
  };

  return { pendingFrom, addNote, handlePick, onBackgroundPointerDown };
};
