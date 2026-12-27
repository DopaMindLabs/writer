import { useTranslation } from 'react-i18next';
import { useDraggable } from '@/components/libs/dnd';
import type { WriterNotebookAsset } from '@/db/schema';
import type { InkPage } from 'writer-notebook/core';
import { useInkThumbnail } from './ink/useInkThumbnail';
import { useEffect, useRef } from 'react';
import { useObjectUrl } from '@/hooks/useObjectUrl';
import { cn } from '@/lib/utils';

interface NotebookPageThumbnailProps {
  readonly blob?: Blob;
  readonly ink?: InkPage;
  readonly assets?: readonly WriterNotebookAsset[];
  readonly pageNumber: number;
  readonly selected: boolean;
  readonly focusWhenSelected?: boolean;
  readonly dragId?: string;
  readonly picked?: boolean;
  readonly unfiled?: boolean;
  readonly onSelect: (extend: boolean) => void;
}

const thumbnailClass = (selected: boolean, dragging: boolean, picked?: boolean) => cn(
  'relative h-24 w-16 shrink-0 border bg-paper p-1 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink',
  dragging && 'opacity-50',
  picked && 'ring-1 ring-ink ring-offset-1 ring-offset-paper-2',
  selected || picked ? 'border-ink' : 'border-rule hover:border-ink-3',
);

export const NotebookPageThumbnail = ({
  blob, ink, assets, dragId, picked, unfiled,
  pageNumber,
  selected,
  focusWhenSelected = false,
  onSelect,
}: NotebookPageThumbnailProps) => {
  const { t } = useTranslation('screens');
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: dragId ?? '', disabled: !dragId });
  const preview = useInkThumbnail(ink, assets);
  const url = useObjectUrl(blob ?? preview);
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!selected || !ref.current) return;
    ref.current.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    if (focusWhenSelected) ref.current.focus();
  }, [focusWhenSelected, selected]);

  return (
    <button
      ref={(node) => { ref.current = node; setNodeRef(node); }}
      {...listeners}
      type="button"
      aria-label={t(unfiled ? 'notebook.unfiledPage' : 'notebook.pageNumber', { number: pageNumber })}
      aria-pressed={picked}
      aria-current={selected ? 'page' : undefined}
      onClick={(event) => { onSelect(event.shiftKey); }}
      className={thumbnailClass(selected, isDragging, picked)}
    >
      {ink && !url && ink.guide !== 'off' ? (
        <span aria-hidden className="block h-full w-full" style={{
          backgroundImage: 'linear-gradient(var(--rule) 1px, transparent 1px)' +
            (ink.guide === 'grid' ? ',linear-gradient(to right, var(--rule) 1px, transparent 1px)' : ''),
          backgroundSize: '8px 8px',
        }} />
      ) : null}
      {url ? <img draggable={false} src={url} alt="" aria-hidden className="h-full w-full object-contain" /> : null}
      <span className="absolute bottom-1 right-1 bg-paper/90 px-1 font-sans text-xs tracking-normal text-ink-3">
        {pageNumber}
      </span>
    </button>
  );
};
