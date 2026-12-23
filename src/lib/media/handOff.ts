import { handOffSchema, referenceOf, toBibtex } from '@dopamindlabs/writer-pdf/citations';
import type { Paper } from '@dopamindlabs/writer-pdf/library';
import type { Citation } from '@/db/schema';
import { db } from '@/db/db';
import { createDoc } from '@/lib/docs';
import { newId } from '@/lib/ids';
import { createSection } from '@/lib/sections/createSection';
import {
  currentPrincipal,
  newEntityMetadata,
  touchedEntityMetadata,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';

const block = (text: string) => ({
  type: 'paragraph',
  direction: null,
  format: '',
  indent: 0,
  textFormat: 0,
  textStyle: '',
  version: 1,
  children: [{ detail: 0, format: 0, mode: 'normal', style: '', text, type: 'text', version: 1 }],
});

export const importHandOff = async (spaceId: string, file: File) => {
  if (file.size > 10000000) throw new Error('Choose a Writer PDF notes file under 10 MB.');
  const source = handOffSchema.parse(JSON.parse(await file.text()));
  const sections = await db.sections.where({ spaceId }).toArray();
  const sectionId =
    sections.find((s) => s.label === 'Research')?.id ?? (await createSection(spaceId, 'Research', sections.length));
  const lines = [
    source.citation,
    source.notes,
    ...source.excerpts.flatMap((e) => ['“' + e.quote + '” (p. ' + String(e.page) + ')', e.comment]),
  ];
  const body = JSON.stringify({
    root: {
      type: 'root',
      direction: null,
      format: '',
      indent: 0,
      version: 1,
      children: lines.filter(Boolean).map(block),
    },
  });
  return createDoc({ name: source.title, body, sectionId, spaceId });
};
const kind = (item: string) => {
  switch (item) {
    case 'book':
      return 'book';
    case 'journalArticle':
      return 'article';
    case 'bookSection':
      return 'chapter';
    default:
      return 'misc';
  }
};
const citationSource = (paper: Paper) => {
  const source = paper.source;
  if (source.kind !== 'zotero') throw new Error('Choose a reference');
  const ref = paper.records.find((i) => i.key === source.itemKey);
  return { ref, account: source.account };
};
const identity = (old?: Citation) => ({ id: old?.id ?? newId(), useCount: old?.useCount ?? 0 });
export const writeCitation = async (
  paper: Paper,
  principal: Awaited<ReturnType<typeof currentPrincipal>>,
  existingOnly: boolean,
) => {
  const { ref, account } = citationSource(paper);
  if (!ref) {
    if (existingOnly) return;
    throw new Error('No reference');
  }
  const entry = referenceOf(ref);
  const spaceId = paper.scope;
  const key = 'zotero-' + account + '-' + ref.key;

  const old = (await db.citations.where({ spaceId }).toArray()).find((c) => c.key === key);
  const raw = toBibtex(entry, key);
  if (existingOnly && !old) return;
  if (old?.raw === raw) return;
  const metadata = old ? touchedEntityMetadata(old, principal) : newEntityMetadata(spaceId, principal);
  await db.citations.put({
    ...metadata,
    key,
    spaceId,
    ...identity(old),
    title: entry.title,
    authors: entry.authors.join(' and '),
    year: Number(entry.year),
    raw,
    type: kind(ref.itemType),
  });
};
export const citePaper = async (paper: Paper) => {
  const principal = await currentPrincipal();
  await db.transaction('rw', db.citations, () => writeCitation(paper, principal, false));
};
