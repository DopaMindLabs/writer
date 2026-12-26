import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/core/database/db';
import { samplePdf } from '@/shared/testing/fixtures/mediaFixture';
import { NoteKind } from '@/core/database/schema';
import { filePdfToBrainSpace } from './filePdfToBrainSpace';

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()));
  await db.media.put(samplePdf);
});

describe('filePdfToBrainSpace', () => {
  it('refuses missing sources and PDFs from other spaces without creating a card', async () => {
    const at = { l: 12, t: 10 };
    await expect(filePdfToBrainSpace({ mediaId: 'missing', spaceId: 's1', at })).rejects.toThrow('unavailable');
    await expect(filePdfToBrainSpace({ mediaId: 'm1', spaceId: 'other', at })).rejects.toThrow('unavailable');
    expect(await db.notes.count()).toBe(0);
  });

  it('staggers cards added from the reader without copying local PDF names into synced notes', async () => {
    const first = await filePdfToBrainSpace({ spaceId: 's1', mediaId: 'm1' });
    const second = await filePdfToBrainSpace({ spaceId: 's1', mediaId: 'm1' });
    expect(first.l).toBeGreaterThan(0);
    expect(second.l).toBeGreaterThan(first.l);
    expect(first.title).toBeUndefined();
    expect(first.body).toBe('');
  });

  it('creates a pdf card anchored to the media at the drop point', async () => {
    const note = await filePdfToBrainSpace({
      spaceId: 's1',
      mediaId: 'm1',
      at: { l: 120, t: 60 },
    });
    expect(note.kind).toBe(NoteKind.Pdf);
    expect(note.accessScopeId).toBe('s1');
    expect(note.createdBy).toBeTruthy();
    expect(note.updatedBy).toBe(note.createdBy);
    expect(note.mutationId).toBeTruthy();
    expect(note.mediaId).toBe('m1');
    expect(note.l).toBe(120);
    expect(note.t).toBe(60);
    expect(note.typeVersion).toBe('1.0.0');
    expect(await db.notes.get(note.id)).toBeDefined();
  });

  it('clamps a negative drop point to the canvas origin', async () => {
    const note = await filePdfToBrainSpace({
      spaceId: 's1',
      mediaId: 'm1',
      at: { l: -50, t: -10 },
    });
    expect(note.l).toBe(0);
    expect(note.t).toBe(0);
  });

  it('requires a space and a media id', async () => {
    await expect(
      filePdfToBrainSpace({ spaceId: '', mediaId: 'm1', at: { l: 0, t: 0 } }),
    ).rejects.toThrow();
    await expect(
      filePdfToBrainSpace({ spaceId: 's1', mediaId: '', at: { l: 0, t: 0 } }),
    ).rejects.toThrow();
  });
});
