import type { Citation } from '@/core/database/schema';

type RowMode = 'view' | 'edit';

export type OpenRowState = { id: string; mode: RowMode } | null;

export interface EditDraft {
  key: string;
  authors: string;
  title: string;
  year: string;
  type: Citation['type'];
}

export type CitationFields = Pick<Citation, 'key' | 'authors' | 'title' | 'year' | 'type'>;

export interface CitationInput extends CitationFields {
  spaceId: string;
}

export interface PagedCitationsOpts {
  page: number;
  pageSize: number;
  query: string;
}

export interface PagedCitations {
  rows: Citation[];
  totalCount: number;
  totalInSpace: number;
  totalPages: number;
  currentPage: number;
}
