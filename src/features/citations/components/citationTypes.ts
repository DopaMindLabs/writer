import type { Citation } from '@/core/database/schema';

export const TYPE_OPTIONS: Citation['type'][] = ['book', 'article', 'chapter', 'misc'];

export const TYPE_LABELS: Record<Citation['type'], string> = {
  book: 'Book',
  article: 'Article',
  chapter: 'Chapter',
  misc: 'Misc',
};
