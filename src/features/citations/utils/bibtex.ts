import { parse } from '@retorquere/bibtex-parser';
import type { CitationFields, CitationInput } from '@/features/citations/citations.types';

const stringField = (v: unknown): string | undefined => {
  if (typeof v === 'string') return v.trim();
  if (Array.isArray(v) && typeof v[0] === 'string') return (v[0]).trim();
  return undefined;
};

const numberField = (v: unknown): number | undefined => {
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const m = /\d{4}/.exec(v);
    if (m) return parseInt(m[0], 10);
  }
  return undefined;
};

const formatCreator = (creator: unknown): string => {
  if (!creator || typeof creator !== 'object') return '';
  const name = 'name' in creator ? stringField(creator.name) : undefined;
  if (name) return name;
  const first = 'firstName' in creator ? stringField(creator.firstName) : undefined;
  const last = 'lastName' in creator ? stringField(creator.lastName) : undefined;
  if (last === 'others' && !first) return 'et al.';
  const prefix = 'prefix' in creator ? stringField(creator.prefix) : undefined;
  const suffix = 'suffix' in creator ? stringField(creator.suffix) : undefined;
  return [prefix, first, last, suffix].filter(Boolean).join(' ');
};

const extractAuthors = (fields: Record<string, unknown>): string => {
  const author = fields.author;
  if (Array.isArray(author) && author.length > 0 && typeof author[0] === 'object') {
    const names = author.map(formatCreator).filter(Boolean);
    if (names.length > 0) return names.join(', ');
  }
  return stringField(author) ?? '(unknown)';
};

const mapType = (type: string | undefined): CitationFields['type'] => {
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
    case undefined:
      return 'misc';
    default:
      return 'misc';
  }
};

export const parseBibtexText = (text: string, spaceId: string): CitationInput[] => {
  const out: CitationInput[] = [];
  for (const entry of parse(text).entries ?? []) {
    if (!entry.key) continue;
    const fields = entry.fields ?? {};
    out.push({
      spaceId,
      key: entry.key,
      authors: extractAuthors(fields),
      title: stringField(fields.title) ?? '(untitled)',
      year: numberField(fields.year ?? fields.date) ?? 0,
      type: mapType(entry.type),
    });
  }
  return out;
};

export const parseBibtexFile = async (file: File, spaceId: string): Promise<CitationInput[]> =>
  parseBibtexText(await file.text(), spaceId);

const bibtexTypeFor = (c: CitationFields): string => {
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

export const serializeCitationsToBibtex = (citations: readonly CitationFields[]): string => {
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
