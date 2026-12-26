import { useCallback, useEffect, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/replicatedRowUpdate';
import type { Note } from '@/core/database/schema';

const MIN_W = 120;

const MIN_H = 60;

const MAX_W = 480;

const MAX_H = 360;

type DragState =
  | { kind: 'idle' }
  | {
      kind: 'move';
      pointerId: number;
      startX: number;
      startY: number;
      origL: number;
      origT: number;
    }
  | {
      kind: 'resize';
      pointerId: number;
      startX: number;
      startY: number;
      origW: number;
      origH: number;
    };

const capturePointer = (el: HTMLElement, pointerId: number) => {
  try {
    el.setPointerCapture(pointerId);
  } catch {
    /* environments without pointer capture (jsdom) */
  }
};

const releasePointer = (el: HTMLElement, pointerId: number) => {
  try {
    el.releasePointerCapture(pointerId);
  } catch {
    /* ignore */
  }
};

interface NotePos {
  l: number;
  t: number;
  w: number;
  h: number;
}

const applyDragDelta = (
  p: NotePos,
  drag: Extract<DragState, { kind: 'move' | 'resize' }>,
  dx: number,
  dy: number,
): NotePos => {
  if (drag.kind === 'move') {
    return {
      ...p,
      l: Math.max(0, drag.origL + dx),
      t: Math.max(0, drag.origT + dy),
    };
  }
  return {
    ...p,
    w: Math.min(MAX_W, Math.max(MIN_W, drag.origW + dx)),
    h: Math.min(MAX_H, Math.max(MIN_H, drag.origH + dy)),
  };
};

interface NoteDragApi {
  pos: { l: number; t: number; w: number; h: number };
  drag: DragState;
  onSurfacePointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onResizePointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => Promise<void>;
}

type SetDrag = (drag: DragState) => void;

interface BeginMoveCtx {
  note: Note;
  editing: 'none' | 'title' | 'body';
  onPick: (e: ReactPointerEvent<HTMLDivElement>) => void;
  setDrag: SetDrag;
}

const beginMove = (
  e: ReactPointerEvent<HTMLDivElement>,
  { note, editing, onPick, setDrag }: BeginMoveCtx,
) => {
  if (editing !== 'none') return;
  if (e.button !== 0) return;
  const target = e.target as HTMLElement;
  if (target.closest('[data-resize-handle]')) return;
  if (target.closest('[data-no-drag]')) return;
  onPick(e);
  if (e.shiftKey) return;
  capturePointer(e.currentTarget, e.pointerId);
  setDrag({
    kind: 'move',
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    origL: note.l,
    origT: note.t,
  });
  e.preventDefault();
};

const beginResize = (
  e: ReactPointerEvent<HTMLDivElement>,
  note: Note,
  setDrag: SetDrag,
) => {
  if (e.button !== 0) return;
  e.stopPropagation();
  capturePointer(e.currentTarget, e.pointerId);
  setDrag({
    kind: 'resize',
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    origW: note.w,
    origH: note.h,
  });
};

export const useNoteDrag = (
  note: Note,
  editing: 'none' | 'title' | 'body',
  onPick: (e: ReactPointerEvent<HTMLDivElement>) => void,
): NoteDragApi => {
  const [drag, setDrag] = useState<DragState>({ kind: 'idle' });
  const [pos, setPos] = useState({ l: note.l, t: note.t, w: note.w, h: note.h });

  useEffect(() => {
    if (drag.kind !== 'idle') return;
    setPos({ l: note.l, t: note.t, w: note.w, h: note.h });
  }, [note.l, note.t, note.w, note.h, drag.kind]);

  const onSurfacePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      beginMove(e, { note, editing, onPick, setDrag });
    },
    [editing, onPick, note],
  );

  const onResizePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      beginResize(e, note, setDrag);
    },
    [note],
  );

  const onPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (drag.kind === 'idle') return;
      if (e.pointerId !== drag.pointerId) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      setPos((p) => applyDragDelta(p, drag, dx, dy));
    },
    [drag],
  );

  const onPointerUp = useCallback(
    async (e: ReactPointerEvent<HTMLDivElement>) => {
      if (drag.kind === 'idle') return;
      if (e.pointerId !== drag.pointerId) return;
      releasePointer(e.currentTarget, e.pointerId);
      const patch =
        drag.kind === 'move'
          ? { l: pos.l, t: pos.t }
          : { w: pos.w, h: pos.h };
      await updateReplicatedRow(db.notes, note.id, patch);
      setDrag({ kind: 'idle' });
    },
    [drag, note.id, pos.l, pos.t, pos.w, pos.h],
  );

  return {
    pos,
    drag,
    onSurfacePointerDown,
    onResizePointerDown,
    onPointerMove,
    onPointerUp,
  };
};
