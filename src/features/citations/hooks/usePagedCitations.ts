import type { PagedCitations, PagedCitationsOpts } from '@/features/citations/citations.types';
import { queryCitationsPage } from '@/features/citations/repositories/citationQueries';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';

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
