import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { useTranslation } from 'react-i18next';
import { db } from '@/db/db';
import { newId } from '@/lib/ids';
import type { PrincipalId } from 'writer-sync/core';
import {
  currentPrincipal,
  newEntityMetadata,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { useNotes } from '@/hooks/useNotes';
import {
  useNoteAttachmentsBySpace,
  attachmentsForNote,
} from '@/hooks/useNoteAttachments';
import { useConnections } from '@/hooks/useConnections';
import { useCanvasPdfDrop } from '@/hooks/useCanvasPdfDrop';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { useSpace } from '@/hooks/useSpaces';
import { useUI } from '@/store/ui';
import { getTemplate } from '@/data/templates';
import { getNoteType } from '@/data/note-types';
import { NOTE_KIND_LABEL } from '@/data/note-kinds';
import { useIsPhone } from '@/hooks/useIsPhone';
import { BrainSpaceAddButton } from './BrainSpaceAddButton';
import { BrainSpaceColumn } from './BrainSpaceColumn';
import { BrainSpaceNote } from './BrainSpaceNote';
import { BrainSpaceConnection } from './BrainSpaceConnection';
import { BrainSpaceDetailDrawer } from './BrainSpaceDetailDrawer';
import {
  NoteKind,
  NoteLayout,
  NoteState,
  type Note,
  type Connection,
  type NoteAttachment,
} from '@/db/schema';
import { TypographyLabel, TypographyP } from '@/components/ui/typography';

interface BrainSpaceCanvasProps {
  spaceId: string;
}

const DEFAULT_W = 184;
const DEFAULT_H = 80;
const IMAGE_DEFAULT_W = 240;
const IMAGE_DEFAULT_H = 200;
const CONTENT_MARGIN = 200;

interface ContentExtent {
  width: number;
  height: number;
}

const contentExtent = (notes: Note[]): ContentExtent => {
  let width = 0;
  let height = 0;
  for (const n of notes) {
    width = Math.max(width, n.l + n.w);
    height = Math.max(height, n.t + n.h);
  }
  return {
    width: width + CONTENT_MARGIN,
    height: height + CONTENT_MARGIN,
  };
};

interface ConnectionsLayerProps {
  connections: Connection[];
  notesById: Map<string, Note>;
  extent: ContentExtent;
}

const ConnectionsLayer = ({
  connections,
  notesById,
  extent,
}: ConnectionsLayerProps) => (
  <svg
    className="pointer-events-none absolute left-0 top-0"
    width={extent.width}
    height={extent.height}
    style={{ pointerEvents: 'none' }}
  >
    <g style={{ pointerEvents: 'auto' }}>
      {connections.map((c) => {
        const from = notesById.get(c.fromNoteId);
        const to = notesById.get(c.toNoteId);
        if (!from || !to) return null;
        return (
          <BrainSpaceConnection key={c.id} connection={c} from={from} to={to} />
        );
      })}
    </g>
  </svg>
);

const CanvasEmptyState = () => {
  const { t } = useTranslation('screens');
  const isPhone = useIsPhone();
  return (
    <div
      data-testid="brain-canvas-empty"
      className="pointer-events-none absolute inset-0 flex items-center justify-center text-center"
    >
      <div>
        <TypographyP variant="emptyHint">
          {t('brainSpace.canvas.emptyTitle')}
        </TypographyP>
        <TypographyLabel variant="wide" className="mt-1 text-ink-4">
          {t(isPhone ? 'brainSpace.canvas.columnEmptyHint' : 'brainSpace.canvas.emptyHint')}
        </TypographyLabel>
      </div>
    </div>
  );
};

const CanvasPendingHint = () => {
  const { t } = useTranslation('screens');
  return (
    <div
      data-testid="brain-canvas-pending-hint"
      className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-ink bg-paper px-3 py-1 font-mono text-[10px] tracking-wider text-ink"
    >
      {t('brainSpace.canvas.pendingHint')}
    </div>
  );
};

interface CanvasToolbarProps {
  toolbarKinds: NoteKind[];
  onAddNote: (kind: NoteKind) => void;
}

const CanvasToolbar = ({ toolbarKinds, onAddNote }: CanvasToolbarProps) => (
  <div
    data-tour="tour-brainspace-add-note"
    data-testid="brain-canvas-toolbar"
    className="absolute bottom-5 left-1/2 -translate-x-1/2 border border-ink bg-paper"
  >
    {toolbarKinds.map((kind, i) => (
      <button
        key={kind}
        data-testid={`brain-canvas-tool-${kind}`}
        type="button"
        onClick={() => { onAddNote(kind); }}
        className={
          'inline-block px-3 py-1.5 font-sans text-[11px] text-ink-3 hover:text-ink' +
          (i < toolbarKinds.length - 1 ? ' border-r border-rule' : '')
        }
      >
        + {NOTE_KIND_LABEL[kind]}
      </button>
    ))}
  </div>
);

/** The phone column has no canvas to scroll, so new notes start from its corner. */
const NO_SCROLLER: RefObject<HTMLDivElement | null> = { current: null };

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

const useCanvasInteractions = (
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
      return note.id;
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

interface CanvasScrollProps {
  spaceId: string;
  notes: Note[];
  connections: Connection[];
  notesById: Map<string, Note>;
  attachmentsByNote: Map<string, NoteAttachment[]>;
  focusedNoteId: string | null;
  pendingFrom: string | null;
  extent: ContentExtent;
  scrollRef: RefObject<HTMLDivElement | null>;
  onPick: (id: string, e: ReactPointerEvent<HTMLDivElement>) => void;
}

const CanvasScroll = ({
  spaceId,
  notes,
  connections,
  notesById,
  attachmentsByNote,
  focusedNoteId,
  pendingFrom,
  extent,
  scrollRef,
  onPick,
}: CanvasScrollProps) => (
  <div
    ref={scrollRef}
    data-testid="brain-canvas-scroll"
    className="absolute inset-0 overflow-auto"
  >
    <div
      data-testid="brain-canvas-content"
      className="relative min-h-full min-w-full"
      style={{
        width: extent.width,
        height: extent.height,
        backgroundImage:
          'radial-gradient(circle at 1px 1px, var(--rule) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <ConnectionsLayer
        connections={connections}
        notesById={notesById}
        extent={extent}
      />

      {notes.map((n) => (
        <BrainSpaceNote
          key={n.id}
          note={n}
          spaceId={spaceId}
          selected={focusedNoteId === n.id}
          pending={pendingFrom === n.id}
          attachments={attachmentsForNote(attachmentsByNote, n.id)}
          onPick={(e) => { onPick(n.id, e); }}
        />
      ))}
    </div>
  </div>
);

const useToolbarKinds = (spaceId: string): NoteKind[] => {
  const template = useSpace(spaceId)?.template;
  return useMemo(() => {
    const kinds = template ? getTemplate(template)?.noteKinds : undefined;
    return kinds && kinds.length > 0 ? kinds : [NoteKind.Blank];
  }, [template]);
};

const DesktopCanvas = ({ spaceId }: BrainSpaceCanvasProps) => {
  const { t } = useTranslation('screens');
  const notes = useNotes(spaceId);
  const connections = useConnections(spaceId);
  const focusedNoteId = useUI((s) => s.focusedNoteId);

  const toolbarKinds = useToolbarKinds(spaceId);

  const notesById = useMemo(() => {
    const m = new Map<string, Note>();
    for (const n of notes) m.set(n.id, n);
    return m;
  }, [notes]);

  const attachmentsByNote = useNoteAttachmentsBySpace(spaceId);

  const scrollRef = useRef<HTMLDivElement>(null);

  const { pendingFrom, addNote, handlePick, onBackgroundPointerDown } =
    useCanvasInteractions(spaceId, notes.length, scrollRef);
  const pdfDrop = useCanvasPdfDrop(spaceId, scrollRef);

  const extent = useMemo(() => contentExtent(notes), [notes]);

  return (
    <div
      data-tour="tour-brainspace-canvas"
      data-testid="brain-canvas"
      onPointerDown={onBackgroundPointerDown}
      onDragOver={pdfDrop.onDragOver}
      onDrop={pdfDrop.onDrop}
      className="relative h-full min-w-0 flex-1 overflow-hidden bg-paper"
    >
      <CanvasScroll
        spaceId={spaceId}
        notes={notes}
        connections={connections}
        notesById={notesById}
        attachmentsByNote={attachmentsByNote}
        focusedNoteId={focusedNoteId}
        pendingFrom={pendingFrom}
        extent={extent}
        scrollRef={scrollRef}
        onPick={(id, e) => { void handlePick(id, e); }}
      />

      {notes.length === 0 && <CanvasEmptyState />}

      <CanvasToolbar
        toolbarKinds={toolbarKinds}
        onAddNote={(kind) => { void addNote(kind); }}
      />

      {pendingFrom && <CanvasPendingHint />}
      {pdfDrop.failed && (
        <InlineBanner className="relative z-10" role="alert" kind="error" dismissible onDismiss={pdfDrop.dismiss}>
          {t('brainSpace.canvas.pdfFailed')}
        </InlineBanner>
      )}

      <BrainSpaceDetailDrawer spaceId={spaceId} />
    </div>
  );
};

/** The phone's brain space: a column of cards with one Add button. */
const PhoneBrainSpace = ({ spaceId }: BrainSpaceCanvasProps) => {
  const notes = useNotes(spaceId);
  const attachmentsByNote = useNoteAttachmentsBySpace(spaceId);
  const toolbarKinds = useToolbarKinds(spaceId);
  const openDetail = useUI((s) => s.openDetail);
  const { addNote } = useCanvasInteractions(spaceId, notes.length, NO_SCROLLER);
  return (
    <div
      data-tour="tour-brainspace-canvas"
      data-testid="brain-canvas"
      className="relative h-full min-w-0 flex-1 overflow-hidden bg-paper"
    >
      <BrainSpaceColumn notes={notes} attachmentsByNote={attachmentsByNote} onOpen={openDetail} />
      {notes.length === 0 && <CanvasEmptyState />}
      <BrainSpaceAddButton
        kinds={toolbarKinds}
        onAdd={(kind) => { void addNote(kind).then(openDetail); }}
      />
      <BrainSpaceDetailDrawer spaceId={spaceId} />
    </div>
  );
};

export const BrainSpaceCanvas = ({ spaceId }: BrainSpaceCanvasProps) => {
  const isPhone = useIsPhone();
  return isPhone ? <PhoneBrainSpace spaceId={spaceId} /> : <DesktopCanvas spaceId={spaceId} />;
};
