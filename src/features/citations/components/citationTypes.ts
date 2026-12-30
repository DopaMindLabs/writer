import type { Citation } from '@/core/database/schema';

export const CITATION_TYPES: readonly Citation['type'][] = ['book', 'article', 'chapter', 'misc'];

export const isCitationType = (value: string): value is Citation['type'] =>
  CITATION_TYPES.some((type) => type === value);
