import { useTranslation } from 'react-i18next';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { TypographyP } from '@dopamindlabs/writer-ui/typography';
import { formatBytes } from '@/features/settings/sync';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { MEDIA_DND_TYPE } from '@/shared/constants/mediaDndType';
import { MediaRowMenu } from './MediaRowMenu';
import { dateLocale } from '@/shared/utils/dateLocale';
import type { MediaItem } from '@/core/database/schema';

interface MediaRowProps {
  item: MediaItem;
  highlightCount: number;
  onOpen: (item: MediaItem) => void;
}

const RECENT_UPLOAD_MS = 3_600_000;

const formatAddedDate = (createdAt: number, language: string): string =>
  new Date(createdAt).toLocaleDateString(dateLocale(language), { month: 'short', day: 'numeric' });

export const MediaRow = ({ item, highlightCount, onOpen }: MediaRowProps) => {
  const { t, i18n } = useTranslation('screens');
  const isRecent = Date.now() - item.createdAt < RECENT_UPLOAD_MS;

  return (
    <div
      data-testid={`media-row-${item.id}`}
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData(MEDIA_DND_TYPE, item.id);
        event.dataTransfer.effectAllowed = 'copy';
      }}
      className="group relative flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-rule px-2 py-2.5 hover:bg-paper-2"
    >
      <span
        aria-hidden="true"
        className={cn(
          'h-[18px] w-[14px] shrink-0 border',
          isRecent ? 'border-ink' : 'border-ink-3',
        )}
      />
      <div className="min-w-0 flex-1 basis-40">
        <TypographyP variant="body" title={item.name} className="truncate text-ink">
          {item.name}
        </TypographyP>
      </div>
      <Eyebrow className="w-20 shrink-0 text-ink-2">
        {t('mediaLibrary.card.pages', { count: item.pageCount })}
      </Eyebrow>
      <Eyebrow className="w-20 shrink-0 text-ink-2">{formatBytes(item.size)}</Eyebrow>
      <Eyebrow
        data-testid="media-row-highlights"
        className={cn('w-24 shrink-0', highlightCount > 0 ? 'text-ink' : 'text-ink-2')}
      >
        {highlightCount > 0
          ? t('mediaLibrary.row.highlights', { count: highlightCount })
          : t('mediaLibrary.row.noHighlights')}
      </Eyebrow>
      <Eyebrow className="w-20 shrink-0 text-right text-ink-2">
        {formatAddedDate(item.createdAt, i18n.language)}
      </Eyebrow>

      {/* Keep the menu above the row button so it receives its own clicks. */}
      <Button
        kind="ghost"
        onClick={() => { onOpen(item); }}
        aria-label={t('mediaLibrary.card.openAria', { name: item.name })}
        data-testid={`media-row-${item.id}-open`}
        className="absolute inset-0 h-auto border-0 p-0"
      />
      <MediaRowMenu item={item} onOpen={onOpen} />
    </div>
  );
};
