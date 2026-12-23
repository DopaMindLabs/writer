import { useLiveQuery } from 'dexie-react-hooks';
import { projectMarks } from '@dopamindlabs/writer-pdf/zotero';
import type { Paper } from '@dopamindlabs/writer-pdf/library';
import { db } from '@/db/db';
import { searchIndexes } from '@/lib/media/paperIndex';
import type { MediaFilter, MediaSort } from '@/lib/media/libraryView';

const matches = (p: Paper, q: string) =>
  [
    p.title,
    ...projectMarks(p, []).map((m) => m.quote + ' ' + (m.note ?? '')),
    ...p.records.map((i) => i.note ?? i.DOI ?? ''),
  ]
    .join(' ')
    .toLowerCase()
    .includes(q.toLowerCase());

export const useResearchList = (spaceId: string, query: string, filter: MediaFilter, sort: MediaSort) => {
  const rows = useLiveQuery(() => db.research.where({ spaceId }).toArray(), [spaceId], []);
  const papers = rows.filter((r) => r.spaceId === spaceId).map((r) => r.paper);
  const indexes = useLiveQuery(() => searchIndexes(papers, query), [rows, spaceId, query]);
  const available = papers.filter((p) => p.state === 'active' || p.state === 'missing');
  const marks = new Map(available.map((p) => [p.id, projectMarks(p, []).length]));
  const active = available.filter((p) => {
    if (filter === 'annotated' && !marks.get(p.id)) return false;
    if (filter === 'unread' && indexes?.has(p.id)) return false;
    return matches(p, query.trim()) || indexes?.get(p.id)?.matches;
  });
  const pages = (p: Paper) => indexes?.get(p.id)?.pages ?? 0;
  if (sort === 'name') active.sort((a, b) => a.title.localeCompare(b.title));
  else if (sort === 'pages') active.sort((a, b) => pages(b) - pages(a));
  else active.sort((a, b) => b.createdAt - a.createdAt);
  return { papers, active, total: available.length, annotations: [...marks.values()].reduce((a, b) => a + b, 0) };
};
export type ResearchList = ReturnType<typeof useResearchList>;
