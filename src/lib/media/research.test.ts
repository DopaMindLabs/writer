import { createPaper, removePaper } from '@dopamindlabs/writer-pdf/library';
import { db } from '@/db/db';
import { CONTENT_TABLES, isEncryptedTable } from '@/lib/cloud/crypto/tableRules';
import { saveLink, writerPapers } from './research';

const paper = () =>
  createPaper({ scope: 's', title: 'Paper', source: { kind: 'zotero', account: '42', attachmentKey: 'ABCD1234' } });
describe('Zotero links', () => {
  it('uses one encrypted record per space, without PDF bytes or credentials', async () => {
    expect(isEncryptedTable('research')).toBe(true);
    expect(CONTENT_TABLES).toContain('research');
    const one = paper();
    await saveLink(one);
    await saveLink(paper());
    await saveLink({ ...paper(), scope: 'other' });
    expect(await db.media.count()).toBe(0);
    expect(await db.research.count()).toBe(2);
    expect(await writerPapers.read(one.id)).toEqual(one);
    const removed = removePaper(one);
    await writerPapers.write(removed, one);
    expect((await writerPapers.read(one.id))?.state).toBe('removed');
    await expect(writerPapers.write(one, one)).rejects.toThrow();
    expect((await db.research.where({ spaceId: 'other' }).first())?.paper.state).toBe('active');
  });
  it('rejects local byte references inside synced rows', async () => {
    await expect(saveLink({ ...paper(), source: { kind: 'local', fileId: 'secret' } })).rejects.toThrow();
  });
});
