import type { MediaItem } from '@/core/database/schema';
import { dateLocale } from '@/shared/utils/dateLocale';

export type MediaFilter = 'all' | 'unread' | 'annotated' | 'cited';
export type MediaSort = 'recent' | 'name' | 'pages';

/** One dated group in the recent-sorted list. `monthLabel` is set only for
 * `kind: 'month'` (with the year when it is not the current one). */
export interface MediaGroup {
  id: string;
  kind: 'today' | 'week' | 'month';
  monthLabel?: string;
  items: MediaItem[];
}

const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

/** The cited tab stays disabled until items can link to citations. */
export const filterMedia = (
  items: MediaItem[],
  counts: Map<string, number>,
  filter: MediaFilter,
  query: string,
): MediaItem[] => {
  const searchTerm = query.trim().toLowerCase();
  return items.filter((item) => {
    if (searchTerm && !item.name.toLowerCase().includes(searchTerm)) return false;
    if (filter === 'unread') return item.openedAt === undefined;
    if (filter === 'annotated') return (counts.get(item.id) ?? 0) > 0;
    return true;
  });
};

export const sortMedia = (items: MediaItem[], sort: MediaSort): MediaItem[] => {
  const copy = [...items];
  if (sort === 'name') return copy.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === 'pages') return copy.sort((a, b) => b.pageCount - a.pageCount);
  return copy.sort((a, b) => b.createdAt - a.createdAt);
};

const createRecencyGroup = (createdAt: number, now: Date, language: string): MediaGroup => {
  const todayStart = startOfDay(now);
  if (createdAt >= todayStart) return { id: 'today', kind: 'today', items: [] };
  if (createdAt >= todayStart - WEEK_MS) return { id: 'week', kind: 'week', items: [] };
  const created = new Date(createdAt);
  const sameYear = created.getFullYear() === now.getFullYear();
  return {
    id: `month-${String(created.getFullYear())}-${String(created.getMonth())}`,
    kind: 'month',
    monthLabel: created.toLocaleDateString(dateLocale(language), {
      month: 'long',
      ...(sameYear ? {} : { year: 'numeric' }),
    }),
    items: [],
  };
};

/** Preserves the order of items already sorted by recency. */
export const groupMediaByRecency = (
  items: MediaItem[],
  now: Date,
  language: string,
): MediaGroup[] => {
  const groups = new Map<string, MediaGroup>();
  for (const item of items) {
    const dateGroup = createRecencyGroup(item.createdAt, now, language);
    const group = groups.get(dateGroup.id) ?? dateGroup;
    group.items.push(item);
    groups.set(dateGroup.id, group);
  }
  return [...groups.values()];
};
