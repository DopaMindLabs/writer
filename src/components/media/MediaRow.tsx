import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { TypographyP } from '@/components/ui/typography';
import { formatBytes } from '@/components/settings/sync/syncFormat';
import { cn } from '@/lib/utils';
import { MEDIA_DND_TYPE } from '@/data/dnd';
import { MediaRowMenu } from './MediaRowMenu';
import type { MediaItem } from '@/db/schema';

interface MediaRowProps {
  item: MediaItem;
  highlightCount: number;
  onOpen: (item: MediaItem) => void;
}

// The freshest rows (added within the hour) get an ink page glyph; older rows
// an ink-3 one, so a new upload reads at a glance.
const FRESH_MS = 3_600_000;

const formatAdded = (createdAt: number): string =>
  new Date(createdAt)
    .toLocaleDateString('en-GB', { month: 'short', day: 'numeric' })
    .toUpperCase();

/**
 * One library row, laid out as a scannable table line: a page glyph, the serif
 * title, then fixed-width mono columns for pages, size, highlight count and the
 * added date. The whole row opens the reader (a stretched overlay button), with
 * a hover-revealed ⋮ menu above it for Open and Delete.
 */
export const MediaRow = ({ item, highlightCount, onOpen }: MediaRowProps) => {
  const { t } = useTranslation('screens');
  const fresh = Date.now() - item.createdAt < FRESH_MS;

  return (
    <div
      data-testid={`media-row-${item.id}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(MEDIA_DND_TYPE, item.id);
        event.dataTransfer.effectAllowed = 'copy';
      }}
      className="group relative flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rule px-2 py-2.5 max-md:flex-nowrap max-md:gap-x-3 max-md:py-3 max-md:pr-0 hover:bg-paper-2"
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-[18px] w-[14px] shrink-0 border',
          fresh ? 'border-ink' : 'border-ink-3',
        )}
      />
      <div className="min-w-0 flex-1 basis-40">
        <TypographyP variant="body" title={item.name} className="truncate text-ink">
          {item.name}
        </TypographyP>
        <p className="truncate text-[14px] text-ink-3 md:hidden">
          {[
            t('mediaLibrary.card.pages', { count: item.pageCount }),
            highlightCount > 0 && t('mediaLibrary.row.highlights', { count: highlightCount }),
          ].filter(Boolean).join(', ')}
        </p>
      </div>
      <Eyebrow className="w-20 shrink-0 text-ink-2 max-md:hidden">
        {t('mediaLibrary.card.pages', { count: item.pageCount })}
      </Eyebrow>
      <Eyebrow className="w-20 shrink-0 text-ink-2 max-md:hidden">{formatBytes(item.size)}</Eyebrow>
      <Eyebrow
        data-testid="media-row-highlights"
        className={cn('w-24 shrink-0 max-md:hidden', highlightCount > 0 ? 'text-ink' : 'text-ink-2')}
      >
        {highlightCount > 0
          ? t('mediaLibrary.row.highlights', { count: highlightCount })
          : t('mediaLibrary.row.noHighlights')}
      </Eyebrow>
      <Eyebrow className="w-20 shrink-0 text-right text-ink-2 max-md:hidden">
        {formatAdded(item.createdAt)}
      </Eyebrow>

      {/* Stretched overlay opens the reader; the ⋮ menu sits above it (z-10) so
          its own clicks are not captured. */}
      <Button
        kind="ghost"
        onClick={() => { onOpen(item); }}
        aria-label={t('mediaLibrary.card.openAria', { name: item.name })}
        data-testid={`media-row-${item.id}-open`}
        className="absolute inset-0 h-auto max-md:h-auto border-0 p-0"
      />
      <MediaRowMenu item={item} onOpen={onOpen} />
    </div>
  );
};
