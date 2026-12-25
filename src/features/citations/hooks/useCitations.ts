import type { Citation } from '@/core/database/schema';
import type { PagedCitations, PagedCitationsOpts } from '@/features/citations/citations.types';
import { listCitations, queryCitationsPage } from '@/features/citations/repositories/citationQueries';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

export const useCitations = (
  spaceId: string | null | undefined,
): Citation[] =>
  useEncryptedLiveQuery(
    () => spaceId ? listCitations(spaceId) : [],
    [spaceId],
    [],
  );

const EMPTY_PAGE: PagedCitations = {
  rows: [],
  totalCount: 0,
  totalInSpace: 0,
  totalPages: 1,
  currentPage: 0,
};

export const usePagedCitations = (
  spaceId: string | null | undefined,
  { page, pageSize, query }: PagedCitationsOpts,
): PagedCitations =>
  useEncryptedLiveQuery(
    () => spaceId ? queryCitationsPage(spaceId, { page, pageSize, query }) : EMPTY_PAGE,
    [spaceId, page, pageSize, query],
    EMPTY_PAGE,
  );
