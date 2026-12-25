import Dexie from 'dexie';
import { db } from '@/core/database/db';
import type { Citation } from '@/core/database/schema';
import type { PagedCitations, PagedCitationsOpts } from '@/features/citations/citations.types';

export const listCitations = async (spaceId: string): Promise<Citation[]> => {
  // Sort after toArray so the encryption middleware decrypts the rows for both the list and export.
  const rows = await db.citations.where('spaceId').equals(spaceId).toArray();
  return rows.sort((a, b) => a.year - b.year);
};

const spaceByYear = (spaceId: string) =>
  db.citations
    .where('[spaceId+year]')
    .between([spaceId, Dexie.minKey], [spaceId, Dexie.maxKey]);

const matchesQuery = (c: Citation, q: string): boolean =>
  [c.key, c.authors, c.title, String(c.year)]
    .join(' ')
    .toLowerCase()
    .includes(q);

export const queryCitationsPage = async (
  spaceId: string,
  { page, pageSize, query }: PagedCitationsOpts,
): Promise<PagedCitations> => {
  const totalInSpace = await spaceByYear(spaceId).count();
  const q = query.trim().toLowerCase();

  if (!q) {
    const totalPages = Math.max(1, Math.ceil(totalInSpace / pageSize));
    const currentPage = Math.min(Math.max(page, 0), totalPages - 1);
    const rows = await spaceByYear(spaceId)
      .offset(currentPage * pageSize)
      .limit(pageSize)
      .toArray();
    return { rows, totalCount: totalInSpace, totalInSpace, totalPages, currentPage };
  }

  // title/authors are unindexed — and encrypted under cloud sync, so a
  // cursor filter would not see them. Read decrypted, then match in memory.
  const all = await spaceByYear(spaceId).toArray();
  const matches = all.filter((c) => matchesQuery(c, q));
  const totalPages = Math.max(1, Math.ceil(matches.length / pageSize));
  const currentPage = Math.min(Math.max(page, 0), totalPages - 1);
  return {
    rows: matches.slice(currentPage * pageSize, (currentPage + 1) * pageSize),
    totalCount: matches.length,
    totalInSpace,
    totalPages,
    currentPage,
  };
};
