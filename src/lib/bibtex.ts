import { init, parse, type Fields, type Name } from '@retorquere/bibtex-parser';
import wasmUrl from '@retorquere/bibtex-parser/bibtex_parser_bg.wasm?url';
import { db } from '@/db/db';
import { newId } from './ids';
import type { Citation } from '@/db/schema';
import type { PrincipalId } from 'writer-sync/core';
import { newEntityMetadata } from '@/lib/writerSyncIntegration/writerEntityMetadata';

const extractYear = (value?: string): number => {
  const match = /\d{4}/.exec(value ?? '');
  return match ? Number(match[0]) : 0;
};

const formatCreator = (c: Name): string => {
  if (c.name) return c.name;
  if (c.lastName === 'others' && !c.firstName) return 'et al.';
  return [c.prefix, c.firstName, c.lastName, c.suffix].filter(Boolean).join(' ');
};

const mapType = (type: string): Citation['type'] => {
  switch (type) {
    case 'book':
    case 'booklet':
      return 'book';
    case 'article':
    case 'inproceedings':
    case 'conference':
      return 'article';
    case 'inbook':
    case 'incollection':
      return 'chapter';
    default:
      return 'misc';
  }
};

export const parseBibtexText = async (
  text: string,
  spaceId: string,
  principal: PrincipalId,
): Promise<Citation[]> => {
  await init({ module_or_path: wasmUrl });
  const { entries } = parse(text);
  const out: Citation[] = [];
  for (const entry of entries) {
    if (!entry.key) continue;
    const fields: Partial<Fields> = entry.fields;
    const authors = fields.author?.map(formatCreator).filter(Boolean) ?? [];
    out.push({
      // An imported citation joins the access scope of the target space.
      ...newEntityMetadata(spaceId, principal),
      id: newId(),
      spaceId,
      key: entry.key,
      authors: authors.length > 0 ? authors.join(', ') : '(unknown)',
      title: fields.title?.trim() ?? '(untitled)',
      year: extractYear(fields.year ?? fields.date),
      type: mapType(entry.type),
      useCount: 0,
    });
  }
  return out;
};

export const parseBibtexFile = async (
  file: File,
  spaceId: string,
  principal: PrincipalId,
): Promise<Citation[]> => {
  const text = await file.text();
  return parseBibtexText(text, spaceId, principal);
};

export const importCitations = async (
  citations: Citation[],
): Promise<{ added: number; skipped: number }> => {
  if (citations.length === 0) return { added: 0, skipped: 0 };

  let added = 0;
  let skipped = 0;
  await db.transaction('rw', db.citations, async () => {
    const bySpace = new Map<string, Citation[]>();
    for (const c of citations) {
      const list = bySpace.get(c.spaceId);
      if (list) list.push(c);
      else bySpace.set(c.spaceId, [c]);
    }

    const toAdd: Citation[] = [];
    for (const [spaceId, group] of bySpace) {
      const pairs = group.map((c) => [spaceId, c.key] as [string, string]);
      const existingRows = await db.citations
        .where('[spaceId+key]')
        .anyOf(pairs)
        .toArray();
      const seen = new Set(existingRows.map((r) => r.key));
      for (const c of group) {
        if (seen.has(c.key)) {
          skipped += 1;
          continue;
        }
        seen.add(c.key);
        toAdd.push(c);
        added += 1;
      }
    }

    if (toAdd.length > 0) await db.citations.bulkAdd(toAdd);
  });
  return { added, skipped };
};

const bibtexTypeFor = (c: Citation): string => {
  switch (c.type) {
    case 'book':
      return 'book';
    case 'article':
      return 'article';
    case 'chapter':
      return 'incollection';
    case 'misc':
      return 'misc';
    default:
      return 'misc';
  }
};

const escapeBraces = (s: string): string => {
  return s.replace(/[{}]/g, '');
};

export const serializeCitationsToBibtex = (citations: Citation[]): string => {
  const parts: string[] = [];
  for (const c of citations) {
    const fields: string[] = [];
    if (c.authors && c.authors !== '(unknown)') {
      fields.push(`  author = {${escapeBraces(c.authors)}}`);
    }
    if (c.title && c.title !== '(untitled)') {
      fields.push(`  title  = {${escapeBraces(c.title)}}`);
    }
    if (c.year > 0) {
      fields.push(`  year   = {${String(c.year)}}`);
    }
    parts.push(`@${bibtexTypeFor(c)}{${c.key},\n${fields.join(',\n')}\n}`);
  }
  return parts.join('\n\n') + (parts.length > 0 ? '\n' : '');
};
