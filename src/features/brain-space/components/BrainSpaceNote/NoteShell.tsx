import type { ReactNode, Ref } from 'react';
import type { Note } from '@/core/database/schema';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { useNoteDrag } from './useNoteDrag';
import { useNoteActions } from './useNoteActions';

const noteShellClass = ({
  selected,
  pending,
  isSeed,
  dragging,
}: {
  selected: boolean;
  pending: boolean;
  isSeed: boolean;
  dragging: boolean;
}) =>
  cn(
    'group absolute flex flex-col gap-1 border bg-paper p-2.5',
    selected || !isSeed ? 'border-ink' : 'border-rule',
    pending && 'outline-2 outline-dashed outline-ink-3 outline-offset-2',
    dragging ? 'cursor-grabbing' : 'cursor-grab',
    selected && 'outline outline-2 outline-ink outline-offset-2',
  );

export const NoteShell = ({
  note,
  selected,
  pending,
  isSeed,
  dragState,
  onContextMenu,
  divRef,
  children,
}: {
  note: Note;
  selected: boolean;
  pending: boolean;
  isSeed: boolean;
  dragState: ReturnType<typeof useNoteDrag>;
  onContextMenu: ReturnType<typeof useNoteActions>['onContextMenu'];
  divRef: Ref<HTMLDivElement>;
  children: ReactNode;
}) => (
  <div
    ref={divRef}
    data-testid={`brain-note-${note.id}`}
    onPointerDown={dragState.onSurfacePointerDown}
    onPointerMove={dragState.onPointerMove}
    onPointerUp={(e) => { void dragState.onPointerUp(e); }}
    onPointerCancel={(e) => { void dragState.onPointerUp(e); }}
    onContextMenu={onContextMenu}
    style={{
      left: dragState.pos.l,
      top: dragState.pos.t,
      width: dragState.pos.w,
      minHeight: dragState.pos.h,
    }}
    className={noteShellClass({
      selected,
      pending,
      isSeed,
      dragging: dragState.drag.kind !== 'idle',
    })}
  >
    {children}
  </div>
);
