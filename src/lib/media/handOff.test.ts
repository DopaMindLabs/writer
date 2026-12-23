import { saveLink, writerPapers } from './research';
import { db } from '@/db/db';
import { createPaper } from '@dopamindlabs/writer-pdf/library';
import { citePaper, importHandOff } from './handOff';

describe('Writer PDF hand-off', () => {
  it('creates a new Research document, preserving page references as text', async () => {
    const file = new File(
      [
        JSON.stringify({
          format: 'writer-paper-1',
          title: 'Reading',
          notes: 'Summary',
          citation: 'A. Author',
          excerpts: [{ page: 4, quote: '<text>', comment: 'Comment' }],
        }),
      ],
      'notes.writer-paper.json',
    );
    const doc = await importHandOff('space', file);
    expect(doc.body).toContain('“<text>” (p. 4)');
    expect(doc.body).toContain('Summary');
    expect(doc.body).toContain('Comment');
    expect(await db.media.count()).toBe(0);
    expect(await db.docs.count()).toBe(1);
    expect(await db.sections.get(doc.sectionId)).toMatchObject({ label: 'Research' });
  });
  it('adds one citation per space and keeps it current when its source is edited', async () => {
    const itemKey = 'ABCD1234';
    const p = createPaper({
      title: 'Field notes',
      scope: 'space',
      source: { kind: 'zotero', account: '42', itemKey, attachmentKey: 'BCDE2345' },
    });
    p.records.push({ key: itemKey, title: 'Field notes', itemType: 'journalArticle', date: '2021', version: 1 });
    await saveLink(p);
    expect(await db.citations.count()).toBe(0);
    await citePaper(p);
    await citePaper(p);
    expect(await db.citations.count()).toBe(1);
    expect(await db.citations.toArray()).toMatchObject([{ title: 'Field notes', year: 2021 }]);
    const records = p.records.map((i) => ({ ...i, version: 2, title: 'Updated title' }));
    await writerPapers.write({ ...p, title: 'Updated title', records }, p);
    expect(await db.citations.toArray()).toMatchObject([{ title: 'Updated title', year: 2021 }]);
  });
});
