import { assert, beforeEach, describe, expect, it } from 'vitest';
import { compareTimestamps } from 'writer-sync/core';
import { db } from '@/core/database/db';
import { sampleCitation, seedBasicSpace } from '@/shared/testing/fixtures/fixtures';
import { currentPrincipal } from '@/core/sync/metadata/writerEntityMetadata';
import { parseBibtexText } from '@/features/citations/utils/bibtex';
import { SAMPLE } from '@/features/citations/utils/bibtex.fixture';
import {
  createManualCitation,
  deleteCitation,
  deleteCitations,
  importCitations,
  setCitationsType,
  updateCitation,
} from './citationRepository';

describe('setCitationsType', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
    await seedBasicSpace();
    await db.citations.bulkPut([
      sampleCitation,
      { ...sampleCitation, id: 'cit2', key: 'roe2021' },
    ]);
  });

  it('retypes every citation it is given', async () => {
    await setCitationsType(['cit1', 'cit2'], 'book');

    const rows = await db.citations.bulkGet(['cit1', 'cit2']);
    expect(rows.map((row) => row?.type)).toEqual(['book', 'book']);
  });

  it('gives each retyped citation its own fresh mutation id', async () => {
    await setCitationsType(['cit1', 'cit2'], 'chapter');

    const rows = await db.citations.bulkGet(['cit1', 'cit2']);
    const ids = rows.map((row) => row?.mutationId);
    expect(new Set(ids).size).toBe(2);
    expect(ids).not.toContain(sampleCitation.mutationId);
  });

  it('rolls back earlier edits if a later row fails', async () => {
    let calls = 0;
    const rejectSecond = () => {
      if (++calls === 2) throw new Error('Rejected update');
    };
    db.citations.hook('updating', rejectSecond);
    try {
      await expect(setCitationsType(['cit1', 'cit2'], 'book')).rejects.toThrow('Rejected update');
      expect(await db.citations.get('cit1')).toEqual(sampleCitation);
    } finally {
      db.citations.hook('updating').unsubscribe(rejectSecond);
    }
  });

  it('writes nothing when no citation is selected', async () => {
    await setCitationsType([], 'misc');

    expect((await db.citations.get('cit1'))?.type).toBe(sampleCitation.type);
  });
});

describe('citation writes', () => {
  it('attributes a new manual entry to the current principal and target space', async () => {
    const principal = await currentPrincipal();
    const id = await createManualCitation('s2', '  A short title  ');
    const row = await db.citations.get(id);
    expect(row).toMatchObject({
      id, spaceId: 's2', accessScopeId: 's2', createdBy: principal, updatedBy: principal,
      authors: '(unknown)', title: 'A short title', type: 'misc', year: 0, useCount: 0,
    });
    expect(row?.key).toMatch(/^manual-\d+$/);
    expect(row?.mutationId).toBeTruthy();
    expect(row?.logicalUpdatedAt).toBeDefined();
  });

  it('updates only editable fields and advances metadata without changing the owner', async () => {
    const principal = await currentPrincipal();
    await db.citations.add(sampleCitation);
    const change = { key: 'ada', title: 'Notes', authors: 'Ada', year: 1843, type: 'book' } as const;
    expect(await updateCitation(sampleCitation, change)).toBe('updated');
    const row = await db.citations.get(sampleCitation.id);
    assert.isDefined(row);
    expect(row).toMatchObject({
      ...change, id: sampleCitation.id, spaceId: sampleCitation.spaceId,
      accessScopeId: sampleCitation.accessScopeId, createdBy: sampleCitation.createdBy,
      updatedBy: principal, useCount: sampleCitation.useCount, raw: sampleCitation.raw,
    });
    expect(row.mutationId).not.toBe(sampleCitation.mutationId);
    expect(compareTimestamps(row.logicalUpdatedAt, sampleCitation.logicalUpdatedAt)).toBeGreaterThan(0);
  });

  it('rejects a conflicting tag without mutating either row', async () => {
    const other = { ...sampleCitation, id: 'cit2', key: 'taken' };
    await db.citations.bulkAdd([sampleCitation, other]);
    const changes = { ...sampleCitation, key: 'taken', title: 'Unwanted change' };
    expect(await updateCitation(sampleCitation, changes)).toBe('duplicate-key');
    expect(await db.citations.bulkGet(['cit1', 'cit2'])).toEqual([sampleCitation, other]);
  });

  it('allows the same tag in a different space and preserves the original scope', async () => {
    await db.citations.add(sampleCitation);
    await importCitations(await parseBibtexText('@book{other, title={Other}}', 's2'));
    const changes = { ...sampleCitation, key: 'other' };
    expect(await updateCitation(sampleCitation, changes)).toBe('updated');
    expect(await db.citations.get('cit1')).toMatchObject({ spaceId: 's1', accessScopeId: 's1', key: 'other' });
  });

  it('deletes only named rows, singly and in bulk', async () => {
    await db.citations.bulkAdd(['first', 'second', 'third', 'last'].map((id) =>
      ({ ...sampleCitation, key: id, id }),
    ));
    await deleteCitation('first');
    expect(await db.citations.get('first')).toBeUndefined();
    await deleteCitations(['second', 'third']);
    expect(await db.citations.toArray()).toEqual([{ ...sampleCitation, id: 'last', key: 'last' }]);
  });
});

describe('importCitations', () => {
  it('stamps accepted rows separately and keeps the first occurrence of each key', async () => {
    const principal = await currentPrincipal();
    const text = '@book{same, title={First}}\n@book{same, title={Second}}';
    const result = await importCitations([
      ...(await parseBibtexText(text, 'one')),
      ...(await parseBibtexText(text, 'two')),
    ]);
    expect(result).toEqual({ added: 2, skipped: 2 });
    const rows = await db.citations.orderBy('spaceId').toArray();
    expect(rows.map((row) => row.spaceId)).toEqual(['one', 'two']);
    for (const row of rows) {
      expect(row).toMatchObject({
        title: 'First', key: 'same', accessScopeId: row.spaceId, createdBy: principal,
        updatedBy: principal, useCount: 0,
      });
    }
    expect(rows[0].mutationId).not.toBe(rows[1].mutationId);
    expect(rows[0].logicalUpdatedAt).not.toEqual(rows[1].logicalUpdatedAt);
  });

  it('keeps imports atomic when writing the batch fails', async () => {
    let calls = 0;
    const rejectSecond = () => {
      if (++calls === 2) throw new Error('Rejected import');
    };
    db.citations.hook('creating', rejectSecond);
    try {
      await expect(importCitations(await parseBibtexText(SAMPLE, 's1'))).rejects.toThrow('Rejected import');
      expect(await db.citations.count()).toBe(0);
    } finally {
      db.citations.hook('creating').unsubscribe(rejectSecond);
    }
  });

  it('adds all entries on first call and skips duplicates on second', async () => {
    const cs = await parseBibtexText(SAMPLE, 's1');
    const first = await importCitations(cs);
    expect(first.added).toBe(4);
    expect(first.skipped).toBe(0);
    expect(await db.citations.count()).toBe(4);

    const second = await importCitations(cs);
    expect(second.added).toBe(0);
    expect(second.skipped).toBe(4);
    expect(await db.citations.count()).toBe(4);
  });

  it('collapses keys repeated within a single import to one row', async () => {
    const dupes = `
@article{same2021, author = {A}, title = {First}, year = {2021}}
@article{same2021, author = {A}, title = {Second}, year = {2021}}
@book{unique2021, author = {B}, title = {Other}, year = {2021}}
`;
    const cs = await parseBibtexText(dupes, 's1');
    expect(cs).toHaveLength(3);

    const res = await importCitations(cs);
    expect(res.added).toBe(2);
    expect(res.skipped).toBe(1);
    expect(await db.citations.where('[spaceId+key]').equals(['s1', 'same2021']).count()).toBe(1);
  });

  it('imports across multiple spaces and scopes duplicate detection per space', async () => {
    const a = await parseBibtexText('@article{k, author = {A}, title = {T}, year = {2020}}', 's1');
    const b = await parseBibtexText('@article{k, author = {A}, title = {T}, year = {2020}}', 's2');
    const res = await importCitations([...a, ...b]);
    expect(res.added).toBe(2);
    expect(res.skipped).toBe(0);
    expect(await db.citations.count()).toBe(2);
  });

  it('returns zero counts for an empty import', async () => {
    const res = await importCitations([]);
    expect(res).toEqual({ added: 0, skipped: 0 });
  });
});
