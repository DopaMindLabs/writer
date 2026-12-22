import type { Citation } from '@/db/schema';

const UNKNOWN_AUTHOR = '(unknown)';
/** From this many authors on, only the first is named. */
const ET_AL_FROM = 3;

const isInitials = (part: string): boolean => /^(\p{Lu}\.?[\s-]*)+$/u.test(part);

const wordCount = (part: string): number => part.split(/\s+/).length;

const lastWord = (name: string): string => name.split(/\s+/).at(-1) ?? name;

/** "Smith, John" and "Smith, J., Lee, B." list a surname, then its given name. */
const isSurnameFirst = (parts: string[]): boolean =>
  parts.length % 2 === 0 &&
  parts.every((part, i) => i % 2 === 0 || isInitials(part) || wordCount(part) === 1);

const surnamesIn = (group: string): string[] => {
  const parts = group.split(',').map((part) => part.trim()).filter(Boolean);
  if (isSurnameFirst(parts)) return parts.filter((_, i) => i % 2 === 0);
  return parts.map(lastWord);
};

/** Surnames from the free-text author field, whichever common order it uses. */
export const authorSurnames = (authors: string): string[] =>
  authors.split(/\s*;\s*|\s+and\s+|\s*&\s*/i).flatMap(surnamesIn);

const nameAuthors = (citation: Pick<Citation, 'authors' | 'title'>): string => {
  const surnames =
    citation.authors.trim() === UNKNOWN_AUTHOR ? [] : authorSurnames(citation.authors);
  if (surnames.length === 0) return citation.title;
  const [first, second] = surnames;
  if (surnames.length >= ET_AL_FROM) return `${first} et al.`;
  return surnames.length === 1 ? first : `${first} and ${second}`;
};

/** The author and date marker that sits in the text: "(Smith and Lee, 2003)". */
export const formatInTextCitation = (
  citation: Pick<Citation, 'authors' | 'title' | 'year'>,
): string => `(${nameAuthors(citation)}, ${citation.year > 0 ? String(citation.year) : 'n.d.'})`;
