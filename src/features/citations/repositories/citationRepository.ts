import { db } from '@/core/database/db';
import type { Citation } from '@/core/database/schema';
import type { CitationFields, CitationInput } from '@/features/citations/citations.types';
import { updateReplicatedRow } from '@/lib/writerSyncIntegration/replicatedRowUpdate';
import {
  currentPrincipal,
  newEntityMetadata,
  touchedMetadataFields,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { newId } from '@/shared/utils/ids';
import type { PrincipalId } from 'writer-sync/core';

const newCitation = (
  { spaceId, key, authors, title, year, type }: CitationInput,
  principal: PrincipalId,
): Citation => ({
  ...newEntityMetadata(spaceId, principal),
  id: newId(),
  spaceId,
  key,
  authors,
  title,
  year,
  type,
  useCount: 0,
});

export const createManualCitation = async (spaceId: string, title: string): Promise<string> => {
  const principal = await currentPrincipal();
  const citation = newCitation({
    spaceId,
    key: `manual-${String(Date.now())}`,
    authors: '(unknown)',
    title: title.trim(),
    year: 0,
    type: 'misc',
  }, principal);
  return db.citations.add(citation);
};

export const updateCitation = async (
  citation: Pick<Citation, 'id' | 'spaceId' | 'key'>,
  { key, authors, title, year, type }: CitationFields,
): Promise<'updated' | 'duplicate-key'> => {
  if (key !== citation.key) {
    const existing = await db.citations
      .where('[spaceId+key]')
      .equals([citation.spaceId, key])
      .first();
    if (existing && existing.id !== citation.id) return 'duplicate-key';
  }
  await updateReplicatedRow(db.citations, citation.id, { key, authors, title, year, type });
  return 'updated';
};

export const deleteCitation = async (id: string): Promise<void> => db.citations.delete(id);

export const deleteCitations = async (ids: readonly string[]): Promise<void> =>
  db.citations.bulkDelete([...ids]);

/** Resolve the principal before opening Dexie's transaction. Each edit needs its own operation ID. */
export const setCitationsType = async (
  ids: readonly string[],
  type: Citation['type'],
): Promise<void> => {
  if (ids.length === 0) return;
  const principal = await currentPrincipal();
  await db.transaction('rw', db.citations, async () => {
    for (const id of ids) {
      await db.citations.update(id, { type, ...touchedMetadataFields(principal) });
    }
  });
};

const groupBySpace = (citations: readonly CitationInput[]): Map<string, CitationInput[]> => {
  const groups = new Map<string, CitationInput[]>();
  for (const citation of citations) {
    const group = groups.get(citation.spaceId);
    if (group) group.push(citation);
    else groups.set(citation.spaceId, [citation]);
  }
  return groups;
};

/** The compound index is non-unique. Check stored and incoming keys in the same write transaction. */
export const importCitations = async (
  citations: readonly CitationInput[],
): Promise<{ added: number; skipped: number }> => {
  if (citations.length === 0) return { added: 0, skipped: 0 };

  const principal = await currentPrincipal();
  const groups = groupBySpace(citations);
  return db.transaction('rw', db.citations, async () => {
    const toAdd: Citation[] = [];
    for (const [spaceId, group] of groups) {
      const pairs = group.map((c): [string, string] => [spaceId, c.key]);
      const existing = await db.citations.where('[spaceId+key]').anyOf(pairs).toArray();
      const seen = new Set(existing.map((row) => row.key));
      for (const citation of group) {
        if (seen.has(citation.key)) continue;
        seen.add(citation.key);
        toAdd.push(newCitation(citation, principal));
      }
    }

    if (toAdd.length > 0) await db.citations.bulkAdd(toAdd);
    return { added: toAdd.length, skipped: citations.length - toAdd.length };
  });
};
