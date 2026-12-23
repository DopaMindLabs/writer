import { paperSchema, type Paper } from '@dopamindlabs/writer-pdf/library';
import { ResearchController, relinkResearch, type ProfileStore } from '@dopamindlabs/writer-pdf/zotero';
import { writeCitation } from './handOff';
import { db } from '@/db/db';
import type { ResearchRow } from '@/db/schema';
import {
  currentPrincipal,
  newEntityMetadata,
  touchedEntityMetadata,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';

const checked = (row: Pick<ResearchRow, 'id' | 'spaceId' | 'paper'>) => {
  const p = paperSchema.parse(row.paper);
  if (p.source.kind !== 'zotero' || p.id !== row.id || p.scope !== row.spaceId) throw new Error('Invalid Zotero paper');
  return p;
};

export const writerPapers: ProfileStore = {
  list: async () => (await db.research.toArray()).map(checked),
  read: async (id) => {
    const row = await db.research.get(id);
    return row ? checked(row) : undefined;
  },
  write: async (paper, expected) => {
    const principal = await currentPrincipal();
    await db.transaction('rw', db.research, db.citations, async () => {
      const row = await db.research.get(paper.id);
      if (!row || JSON.stringify(checked(row)) !== JSON.stringify(paperSchema.parse(expected)))
        throw new Error('Research changed. Retry.');
      await db.research.put({ ...row, paper: checked({ ...row, paper }), ...touchedEntityMetadata(row, principal) });
      if (paper.state === 'active') await writeCitation(paper, principal, true);
    });
  },
};

export const saveLink = async (input: Paper): Promise<void> => {
  const paper = checked({ paper: input, id: input.id, spaceId: input.scope });
  const source = paper.source;
  if (source.kind !== 'zotero') throw new Error('Select a Zotero paper');
  const spaceId = paper.scope;
  const principal = await currentPrincipal();
  const existing = await db.transaction('rw', db.research, async () => {
    const rows = await db.research.where({ spaceId }).toArray();
    const found = rows.find(
      ({ paper: p }) =>
        p.source.kind === 'zotero' &&
        p.source.account === source.account &&
        (p.source.attachmentKey === source.attachmentKey ||
          (p.source.referenceOnly && p.source.itemKey === source.itemKey)),
    );
    if (found) return found.id;
    await db.research.add({ id: paper.id, spaceId, paper, ...newEntityMetadata(spaceId, principal) });
    return undefined;
  });
  if (existing) await research.change(existing, (state) => relinkResearch(state, paper));
};
export const research = new ResearchController(writerPapers);
