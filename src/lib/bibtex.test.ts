import { db } from '@/db/db';
import type { Citation } from '@/db/schema';
import { asPrincipalId } from 'writer-sync/core';
import { sampleMetadata } from '@/test/fixtures';
import {
  importCitations,
  parseBibtexFile,
  parseBibtexText,
  serializeCitationsToBibtex,
} from './bibtex';

const PRINCIPAL = asPrincipalId('me');

const SAMPLE = `
@article{smith2020,
  author = {Smith, John and Doe, Jane},
  title = {On the nature of testing},
  year = {2020},
}

@book{jones1999,
  author = {Jones, Mary},
  title = {A reference book},
  year = {1999},
}

@incollection{nokey2010,
  author = {No One},
  title = {A chapter},
  year = {2010},
}

@misc{minimal,
}
`;

describe('parseBibtexText', () => {
  it('initialises the parser for simultaneous first imports', async () => {
    const [book, article] = await Promise.all([
      parseBibtexText('@book{first, title={First}}', 's1', PRINCIPAL),
      parseBibtexText('@article{second, title={Second}}', 's2', PRINCIPAL),
    ]);
    expect(book).toMatchObject([{ key: 'first', type: 'book', spaceId: 's1' }]);
    expect(article).toMatchObject([{ key: 'second', type: 'article', spaceId: 's2' }]);
  });

  it('parses entries with mapped types', async () => {
    const out = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
    const byKey = Object.fromEntries(out.map((c) => [c.key, c]));
    expect(out).toHaveLength(4);
    expect(byKey.smith2020.type).toBe('article');
    expect(byKey.jones1999.type).toBe('book');
    expect(byKey.nokey2010.type).toBe('chapter');
    expect(byKey.minimal.type).toBe('misc');
  });

  it('extracts year as number from string fields', async () => {
    const out = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
    const smith = out.find((c) => c.key === 'smith2020');
    expect(smith?.year).toBe(2020);
  });

  it('joins multiple authors with commas', async () => {
    const out = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
    const smith = out.find((c) => c.key === 'smith2020');
    expect(smith?.authors).toBe('John Smith, Jane Doe');
  });

  it('handles name particles (van) and "and others"', async () => {
    const text = `@article{lobbezoo2013,
  title = {Prognosis},
  author = {Lobbezoo, Dorien JA and van Kampen, Roel JW and others},
  year = {2013}
}`;
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out[0].authors).toBe('Dorien JA Lobbezoo, van Roel JW Kampen, et al.');
  });

  it('falls back to (untitled) and (unknown) for missing fields', async () => {
    const out = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
    const minimal = out.find((c) => c.key === 'minimal');
    expect(minimal?.title).toBe('(untitled)');
    expect(minimal?.authors).toBe('(unknown)');
    expect(minimal?.year).toBe(0);
  });

  it('returns empty array on empty input', async () => {
    const out = await parseBibtexText('', 's1', PRINCIPAL);
    expect(out).toEqual([]);
  });

  it('does not store the whole-file raw text on each citation', async () => {
    const out = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
    expect(out).toHaveLength(4);
    for (const c of out) {
      expect(c.raw).toBeUndefined();
    }
  });

});

describe('parseBibtexFile', () => {
  it('reads File text and delegates to parseBibtexText', async () => {
    const file = new File(
      ['@article{f1, author = {A, B}, title = {File}, year = {2024}}'],
      'in.bib',
      { type: 'application/x-bibtex' },
    );
    const out = await parseBibtexFile(file, 's1', PRINCIPAL);
    expect(out).toHaveLength(1);
    expect(out[0].key).toBe('f1');
  });

  it('returns empty array for an empty file', async () => {
    const file = new File([''], 'empty.bib', {
      type: 'application/x-bibtex',
    });
    const out = await parseBibtexFile(file, 's1', PRINCIPAL);
    expect(out).toEqual([]);
  });
});

describe('serializeCitationsToBibtex', () => {
  it('round-trips a typical citation', () => {
    const c: Citation = {
      ...sampleMetadata(),
      id: 'x1',
      spaceId: 's1',
      key: 'smith2020',
      authors: 'Smith, John',
      title: 'A title',
      year: 2020,
      type: 'article',
      useCount: 0,
    };
    const out = serializeCitationsToBibtex([c]);
    expect(out).toContain('@article{smith2020,');
    expect(out).toContain('author = {Smith, John}');
    expect(out).toContain('title  = {A title}');
    expect(out).toContain('year   = {2020}');
  });

  it('maps internal types to bibtex types', () => {
    const make = (type: Citation['type']): Citation => ({
      ...sampleMetadata(),
      id: type,
      spaceId: 's1',
      key: type,
      authors: 'A',
      title: 'T',
      year: 2020,
      type,
      useCount: 0,
    });
    const out = serializeCitationsToBibtex([
      make('book'),
      make('chapter'),
      make('misc'),
    ]);
    expect(out).toContain('@book{book');
    expect(out).toContain('@incollection{chapter');
    expect(out).toContain('@misc{misc');
  });

  it('omits placeholder author/title and zero year', () => {
    const c: Citation = {
      ...sampleMetadata(),
      id: 'x',
      spaceId: 's1',
      key: 'empty',
      authors: '(unknown)',
      title: '(untitled)',
      year: 0,
      type: 'misc',
      useCount: 0,
    };
    const out = serializeCitationsToBibtex([c]);
    expect(out).not.toContain('author');
    expect(out).not.toContain('title');
    expect(out).not.toContain('year');
  });

  it('escapes braces in field values', () => {
    const c: Citation = {
      ...sampleMetadata(),
      id: 'x',
      spaceId: 's1',
      key: 'k',
      authors: 'A {weird} name',
      title: 'T',
      year: 2020,
      type: 'misc',
      useCount: 0,
    };
    const out = serializeCitationsToBibtex([c]);
    expect(out).toContain('author = {A weird name}');
  });

  it('returns empty string for empty input', () => {
    expect(serializeCitationsToBibtex([])).toBe('');
  });
});

describe('parseBibtexText edge cases', () => {
  it('extracts a four-digit year from a string with extra text around it', async () => {
    const text = `@article{x, author = {A}, title = {T}, year = {published 1999 reprint}}`;
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out[0].year).toBe(1999);
  });

  it('falls back to year=0 when the year field has no four-digit substring', async () => {
    const text = `@article{x, author = {A}, title = {T}, year = {n.d.}}`;
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out[0].year).toBe(0);
  });

  it('maps inproceedings and conference types to "article"', async () => {
    const text =
      '@inproceedings{p1, author = {A}, title = {T}, year = {2020}}\n' +
      '@conference{c1, author = {A}, title = {T}, year = {2020}}';
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out.find((c) => c.key === 'p1')?.type).toBe('article');
    expect(out.find((c) => c.key === 'c1')?.type).toBe('article');
  });

  it('maps inbook and booklet to their corresponding canonical types', async () => {
    const text =
      '@inbook{b1, author = {A}, title = {T}, year = {2020}}\n' +
      '@booklet{bk1, author = {A}, title = {T}, year = {2020}}';
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out.find((c) => c.key === 'b1')?.type).toBe('chapter');
    expect(out.find((c) => c.key === 'bk1')?.type).toBe('book');
  });

  it('falls back to "misc" for unknown bibtex types', async () => {
    const text = '@unknownType{u1, author = {A}, title = {T}, year = {2020}}';
    const out = await parseBibtexText(text, 's1', PRINCIPAL);
    expect(out.find((c) => c.key === 'u1')?.type).toBe('misc');
  });
});

describe('importCitations', () => {
  it('adds all entries on first call and skips duplicates on second', async () => {
    const cs = await parseBibtexText(SAMPLE, 's1', PRINCIPAL);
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
    const cs = await parseBibtexText(dupes, 's1', PRINCIPAL);
    expect(cs).toHaveLength(3);

    const res = await importCitations(cs);
    expect(res.added).toBe(2);
    expect(res.skipped).toBe(1);
    expect(await db.citations.where('[spaceId+key]').equals(['s1', 'same2021']).count()).toBe(1);
  });

  it('imports across multiple spaces and scopes duplicate detection per space', async () => {
    const a = await parseBibtexText('@article{k, author = {A}, title = {T}, year = {2020}}', 's1', PRINCIPAL);
    const b = await parseBibtexText('@article{k, author = {A}, title = {T}, year = {2020}}', 's2', PRINCIPAL);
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
