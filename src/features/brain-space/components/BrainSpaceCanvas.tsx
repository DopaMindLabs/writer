import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useNotes } from '@/features/brain-space/hooks/useNotes';
import { useNoteAttachmentsBySpace } from '@/features/brain-space/hooks/useNoteAttachmentsBySpace';
import { useConnections } from '@/features/brain-space/hooks/useConnections';
import { useCanvasPdfDrop } from '@/features/brain-space/hooks/useCanvasPdfDrop';
import { InlineBanner } from '@dopamindlabs/writer-ui/InlineBanner';
import { useSpace } from '@/features/spaces';
import { useUI } from '@/core/state/ui';
import { getTemplate } from '@/features/templates/data';
import { BrainSpaceDetailDrawer } from './BrainSpaceDetailDrawer';
import { NoteKind, type Note } from '@/core/database/schema';
import type { ContentExtent } from './BrainSpaceCanvas/BrainSpaceCanvas.types';
import { useCanvasInteractions } from './BrainSpaceCanvas/useCanvasInteractions';
import { CanvasScroll } from './BrainSpaceCanvas/CanvasScroll';
import { CanvasEmptyState } from './BrainSpaceCanvas/CanvasEmptyState';
import { CanvasToolbar } from './BrainSpaceCanvas/CanvasToolbar';
import { CanvasPendingHint } from './BrainSpaceCanvas/CanvasPendingHint';

interface BrainSpaceCanvasProps {
  spaceId: string;
}

const CONTENT_MARGIN = 200;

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

export const BrainSpaceCanvas = ({ spaceId }: BrainSpaceCanvasProps) => {
  const { t } = useTranslation('screens');
  const notes = useNotes(spaceId);
  const connections = useConnections(spaceId);
  const space = useSpace(spaceId);
  const focusedNoteId = useUI((s) => s.focusedNoteId);

  const toolbarKinds = useMemo<NoteKind[]>(() => {
    const tpl = space?.template ? getTemplate(space.template) : undefined;
    const kinds = tpl?.noteKinds;
    return kinds && kinds.length > 0 ? kinds : [NoteKind.Blank];
  }, [space?.template]);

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
        <InlineBanner className="relative z-10" role="alert" kind="error" dismissible dismissLabel={t('common:dismiss')} onDismiss={pdfDrop.dismiss}>
          {t('brainSpace.canvas.pdfFailed')}
        </InlineBanner>
      )}

      <BrainSpaceDetailDrawer spaceId={spaceId} />
    </div>
  );
};
