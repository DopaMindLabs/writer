import { init, parse, type Fields, type Name } from '@retorquere/bibtex-parser';
import wasmUrl from '@retorquere/bibtex-parser/bibtex_parser_bg.wasm?url';
import type { CitationFields, CitationInput } from '@/features/citations/citations.types';

const extractYear = (value?: string): number => {
  const match = /\d{4}/.exec(value ?? '');
  return match ? Number(match[0]) : 0;
};

const formatCreator = (c: Name): string => {
  if (c.name) return c.name;
  if (c.lastName === 'others' && !c.firstName) return 'et al.';
  return [c.prefix, c.firstName, c.lastName, c.suffix].filter(Boolean).join(' ');
};

const mapType = (type: string): CitationFields['type'] => {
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
): Promise<CitationInput[]> => {
  await init({ module_or_path: wasmUrl });
  const { entries } = parse(text);
  const out: CitationInput[] = [];
  for (const entry of entries) {
    if (!entry.key) continue;
    const fields: Partial<Fields> = entry.fields;
    const authors = fields.author?.map(formatCreator).filter(Boolean) ?? [];
    out.push({
      spaceId,
      key: entry.key,
      authors: authors.length > 0 ? authors.join(', ') : '(unknown)',
      title: fields.title?.trim() ?? '(untitled)',
      year: extractYear(fields.year ?? fields.date),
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
