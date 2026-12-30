import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { MediaLibraryHeader } from './MediaLibraryHeader';
import { DropOverlay } from '@dopamindlabs/writer-ui/DropOverlay';
import { MediaLibraryControls } from './MediaLibraryControls';
import { MediaLibraryList, type MediaSection } from './MediaLibraryList';
import { MediaLibraryFooter } from './MediaLibraryFooter';
import { useMediaItems } from '@/features/media-library/hooks/useMediaItems';
import { usePdfAnnotationCounts } from '@/features/pdf-reader/controls';
import { useMediaUpload } from '@/features/media-library/hooks/useMediaUpload';
import { useFileDrop } from '@/shared/hooks/useFileDrop';
import {
  filterMedia,
  sortMedia,
  groupMediaByRecency,
  type MediaFilter,
  type MediaSort,
} from '@/features/media-library/utils/libraryView';
import { routes } from '@/app/routes/routes';
import type { MediaItem } from '@/core/database/schema';

interface MediaLibrarySurfaceProps {
  spaceId: string;
  /**
   * Overrides where a row's open lands. The standalone library screen
   * navigates to the full-page reader (the default); a split-view host passes
   * this so the PDF opens inside its own pane instead.
   */
  onOpenItem?: (item: MediaItem) => void;
}

interface SectionLabelling {
  readonly now: Date;
  readonly language: string;
  readonly today: string;
  readonly week: string;
}

/** Recent sort is grouped by date; name and pages sorts render as one flat list. */
const buildSections = (
  items: MediaItem[],
  sort: MediaSort,
  { now, language, today, week }: SectionLabelling,
): MediaSection[] => {
  if (sort !== 'recent') {
    return items.length > 0 ? [{ key: 'flat', label: null, items }] : [];
  }
  return groupMediaByRecency(items, now, language).map((group) => ({
    key: group.id,
    label:
      group.kind === 'today'
        ? today
        : group.kind === 'week'
          ? week
          : group.monthLabel ?? '',
    items: group.items,
  }));
};

/**
 * A row's open lands on the host's override when given (a split pane keeping
 * the PDF in-pane), else navigates to the full-page reader.
 */
const openVia =
  (
    navigate: ReturnType<typeof useNavigate>,
    spaceId: string,
    onOpenItem?: (item: MediaItem) => void,
  ) =>
  (item: MediaItem): void => {
    if (onOpenItem) {
      onOpenItem(item);
      return;
    }
    void navigate(routes.mediaView(spaceId, item.id));
  };

/**
 * The library as a reading list: a counted header, a search/filter/sort control
 * row, the grouped rows, and a footer. Filtering, sorting and grouping are pure
 * (see `libraryView`); this surface owns only the view state and composition.
 */
export const MediaLibrarySurface = ({ spaceId, onOpenItem }: MediaLibrarySurfaceProps) => {
  const { t, i18n } = useTranslation('screens');
  const navigate = useNavigate();
  const items = useMediaItems(spaceId);
  const counts = usePdfAnnotationCounts(spaceId);
  const upload = useMediaUpload(spaceId);
  const drop = useFileDrop(upload.uploadFiles);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<MediaFilter>('all');
  const [sort, setSort] = useState<MediaSort>('recent');

  const openMedia = openVia(navigate, spaceId, onOpenItem);

  const visible = sortMedia(filterMedia(items, counts, filter, query), sort);
  const sections = buildSections(visible, sort, {
    now: new Date(),
    language: i18n.language,
    today: t('mediaLibrary.list.groupToday'),
    week: t('mediaLibrary.list.groupThisWeek'),
  });
  const annotationTotal = [...counts.values()].reduce((sum, n) => sum + n, 0);

  return (
    <section
      {...drop.handlers}
      data-testid="media-library-surface"
      aria-labelledby="media-library-heading"
      className="relative mx-auto min-h-full w-full max-w-5xl p-6"
    >
      {drop.dragging && (
        <DropOverlay label={t('mediaLibrary.list.dropHint')} testId="media-library-drop-overlay" />
      )}
      <MediaLibraryHeader
        spaceId={spaceId}
        pdfCount={items.length}
        annotationCount={annotationTotal}
        upload={upload}
      />
      <MediaLibraryControls
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        sort={sort}
        onSortChange={setSort}
      />
      {items.length === 0 ? (
        <EmptyState
          data-testid="media-library-empty"
          caption={t('mediaLibrary.emptyCaption')}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          data-testid="media-library-no-matches"
          caption={t('mediaLibrary.list.empty')}
        />
      ) : (
        <MediaLibraryList sections={sections} counts={counts} onOpen={openMedia} />
      )}
      <MediaLibraryFooter shown={visible.length} total={items.length} />
    </section>
  );
};
