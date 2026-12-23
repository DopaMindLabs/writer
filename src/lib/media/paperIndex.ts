import { db } from '@/db/db';
import type { Inspection } from '@dopamindlabs/writer-pdf/inspection';
import type { Paper } from '@dopamindlabs/writer-pdf/library';

const prefix = (spaceId: string) => 'zotero-index/' + encodeURIComponent(spaceId) + '/';
const indexKey = (paper: Paper) => prefix(paper.scope) + paper.id;
export const rememberIndex = async (paper: Paper, scan: Inspection) => {
  await db.meta.put({
    key: indexKey(paper),
    value: { source: paper.source, cover: scan.cover, index: scan.index.map((p) => p.folded) },
  });
};
export const dropIndexes = (spaceId: string) => db.meta.where('key').startsWith(prefix(spaceId)).delete();
export const searchIndexes = async (papers: Paper[], query: string) => {
  const found = new Map<string, { pages: number; matches: boolean }>();
  const term = query.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
  const values = await db.meta.bulkGet(papers.map(indexKey));
  values.forEach((value, i) => {
    const row = value?.value;
    if (!row || typeof row !== 'object' || !('source' in row) || !('index' in row)) return;
    if (JSON.stringify(row.source) !== JSON.stringify(papers[i].source)) return;
    if (Array.isArray(row.index))
      found.set(papers[i].id, {
        pages: row.index.length,
        matches: !!term && row.index.some((s) => typeof s === 'string' && s.includes(term)),
      });
  });
  return found;
};
