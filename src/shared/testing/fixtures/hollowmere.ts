import { db } from '@/core/database/db';
import {
  NoteKind,
  NoteState,
  type Backup,
  type Citation,
  type Connection,
  type Doc,
  type Note,
  type PdfAnnotation,
  type Revision,
  type Section,
  type Space,
} from '@/core/database/schema';
import {
  sampleMetadata,
  sampleWriterNotebook,
  serializedBlocks,
  type BodyBlock,
} from './fixtures';
import { buildHollowmerePdf, HOLLOWMERE_PDF_PAGES, type HollowmerePdf } from './hollowmerePdf';

/** The sample space the designs are drawn with, so a story and its design match. */
export const HOLLOWMERE = {
  spaceId: 'hollowmere',
  docId: 'bell-keeper',
  secondDocId: 'tollhouse',
  mediaId: 'dynamic-systems',
  notebookId: 'field-notes',
  noteId: 'note-ellom',
} as const;

const { spaceId } = HOLLOWMERE;
const metadata = sampleMetadata(spaceId);
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const space = (
  { id, tag, name, template }: Pick<Space, 'id' | 'tag' | 'name' | 'template'>,
  age: number,
): Space => ({
  ...sampleMetadata(id),
  id,
  tag,
  name,
  template,
  shared: false,
  createdAt: Date.now() - age,
  updatedAt: Date.now() - age,
});

const spaces = (): Space[] => [
  {
    ...space({ id: spaceId, tag: 'HM', name: 'Hollowmere', template: 'fiction' }, 14 * DAY),
    updatedAt: Date.now(),
  },
  space({ id: 'lisbon', tag: 'LI', name: 'Lisbon notes', template: 'journal' }, 20 * DAY),
  space({ id: 'six-doors', tag: 'SD', name: 'Six doors', template: 'six-doors' }, 30 * DAY),
  space({ id: 'thesis', tag: 'TH', name: 'Thesis', template: 'humanities' }, 60 * DAY),
];

const section = (id: string, label: string, order: number): Section => ({
  ...metadata,
  id,
  spaceId,
  parentSectionId: null,
  label,
  order,
});

const sections: readonly Section[] = [
  section('manuscript', 'Manuscript', 0),
  section('world', 'World', 1),
  section('workshop', 'Workshop', 2),
];

const BELL_KEEPER: readonly BodyBlock[] = [
  { text: "The bell-keeper's last morning", tag: 'h1' },
  { text: 'The bell-keeper rang on the wrong morning.' },
  {
    text: "There were rules about this. Father Ellom kept them in a book the colour of pepper, and the book was supposed to live on the second shelf above the basin where Mira's mother had once kept the salt, and the salt was supposed to live in a jar that nobody touched until the ninth day of the month. None of these things were in their right places anymore.",
  },
  { text: 'The long way round', tag: 'h2' },
  {
    text: 'Mira walked the long way around the square. She did not look at the tower, because the tower had not been wrong in eighty-one years and she did not want to be the one to notice.',
  },
  { text: 'The bell rang again. She counted: one, two, three. It should have been seven.' },
];

const WHAT_CAME_AFTER: readonly BodyBlock[] = [
  { text: 'What came after', tag: 'h1' },
  {
    text: 'Mira heard the bell first, and would later remember that she had not been afraid of it. Fear was the wrong shape, she would say, for a sound that meant only the start of a long mistake.',
  },
];

const countWords = (blocks: readonly BodyBlock[]): number =>
  blocks.flatMap(({ text }) => text.split(/\s+/)).length;

interface DocSeed {
  readonly id: string;
  readonly sectionId: string;
  readonly name: string;
  readonly wordCount: number;
  readonly blocks?: readonly BodyBlock[];
}

const doc = ({
  id,
  sectionId,
  name,
  wordCount,
  blocks = [{ text: name, tag: 'h1' }],
}: DocSeed): Doc => ({
  ...metadata,
  id,
  spaceId,
  sectionId,
  name,
  body: serializedBlocks([...blocks]),
  meta: { wordCount },
  updatedAt: Date.now() - 25 * MINUTE,
});

const docs = (): Doc[] => {
  const wordCount = countWords(BELL_KEEPER);
  const rows = [
    {
      ...doc({
        id: HOLLOWMERE.docId,
        sectionId: 'manuscript',
        name: 'The bell-keeper',
        wordCount,
        blocks: BELL_KEEPER,
      }),
      meta: {
        wordCount,
        status: 'draft',
        wordLimit: 2000,
        dueDate: Date.now() + 9 * DAY,
      },
    },
    doc({
      id: HOLLOWMERE.secondDocId,
      sectionId: 'manuscript',
      name: 'Chapter 02 — Tollhouse',
      wordCount: countWords(WHAT_CAME_AFTER),
      blocks: WHAT_CAME_AFTER,
    }),
    doc({ id: 'untitled', sectionId: 'manuscript', name: 'untitled (Tue)', wordCount: 94 }),
    doc({ id: 'characters', sectionId: 'world', name: 'Characters', wordCount: 12 }),
    doc({ id: 'places', sectionId: 'world', name: 'Places', wordCount: 7 }),
    doc({ id: 'lore', sectionId: 'world', name: 'Lore & rules', wordCount: 23 }),
  ];
  return rows.map((row, order) => ({ ...row, order }));
};

type NotePlace = Pick<Note, 'id' | 'l' | 't' | 'w' | 'h' | 'kind' | 'body'> & Partial<Note>;

const note = (place: NotePlace): Note => ({
  ...metadata,
  spaceId,
  state: NoteState.User,
  createdAt: Date.now() - 2 * HOUR,
  ...place,
});

const notes = (): Note[] => [
  note({
    id: HOLLOWMERE.noteId,
    l: 40, t: 48, w: 220, h: 120,
    kind: NoteKind.Char,
    title: 'Father Ellom',
    body: 'Keeps the rules in a book the colour of pepper. Has not opened it since the salt went missing.',
    linkedDocId: HOLLOWMERE.docId,
  }),
  note({
    id: 'note-mira',
    l: 340, t: 32, w: 220, h: 110,
    kind: NoteKind.Char,
    title: 'Mira',
    body: 'Counts everything. Will not be the one to notice the tower is wrong.',
  }),
  note({
    id: 'note-tower',
    l: 340, t: 230, w: 220, h: 110,
    kind: NoteKind.Place,
    title: 'The bell tower',
    body: 'Not wrong in eighty-one years. Seven rings, always seven.',
  }),
  note({
    id: 'note-salt',
    l: 40, t: 260, w: 220, h: 100,
    kind: NoteKind.Lore,
    title: 'The salt jar',
    body: 'Nobody touches it until the ninth day of the month.',
  }),
  note({
    id: 'note-three',
    l: 640, t: 130, w: 200, h: 90,
    kind: NoteKind.Question,
    body: 'Who rang the bell if the keeper was already gone?',
  }),
];

const connection = (id: string, fromNoteId: string, toNoteId: string): Connection => ({
  ...metadata,
  id,
  spaceId,
  fromNoteId,
  toNoteId,
  createdAt: Date.now(),
});

const connections = (): Connection[] => [
  connection('ellom-salt', HOLLOWMERE.noteId, 'note-salt'),
  connection('mira-tower', 'note-mira', 'note-tower'),
  connection('tower-three', 'note-tower', 'note-three'),
];

type CitationSeed = readonly [
  key: string,
  authors: string,
  title: string,
  year: number,
  type: Citation['type'],
  useCount: number,
];

const CITATIONS: readonly CitationSeed[] = [
  ['averroes1869', 'Averroes', 'Drei Abhandlungen über die Conjunction', 1869, 'book', 0],
  ['aristotle1877', 'Aristotle', 'The Rhetoric of Aristotle', 1877, 'book', 1],
  ['wilde1899', 'Oscar Wilde', 'The importance of being earnest', 1899, 'book', 0],
  ['aristotle1907', 'Aristotle', 'De anima', 1907, 'book', 0],
  ['merleau1945', 'Merleau-Ponty', 'Phénoménologie de la perception', 1945, 'book', 3],
  ['varela1991', 'Varela, Thompson & Rosch', 'The Embodied Mind', 1991, 'book', 2],
  ['smith2003', 'Smith & Thelen', 'Development as a dynamic system', 2003, 'article', 2],
  ['clark2013', 'Clark', 'Whatever next? Predictive brains', 2013, 'article', 1],
];

const citations: readonly Citation[] = CITATIONS.map(
  ([key, authors, title, year, type, useCount]) => ({
    ...metadata,
    id: key,
    spaceId,
    key,
    authors,
    title,
    year,
    type,
    useCount,
    raw: `@${type}{${key},\n  author = {${authors}},\n  title = {${title}},\n  year = {${String(year)}}\n}`,
  }),
);

const revision = (
  blocks: readonly BodyBlock[],
  age: number,
  details: Pick<Revision, 'id'> & Partial<Revision>,
): Revision => ({
  ...metadata,
  docId: HOLLOWMERE.docId,
  body: serializedBlocks([...blocks]),
  text: blocks.map(({ text }) => text).join('\n'),
  wordCount: countWords(blocks),
  kind: 'auto',
  createdAt: Date.now() - age,
  ...details,
});

const EARLIER_LINE = 'Mira walked across the square without looking at the tower.';

const revisions = (): Revision[] => [
  revision(BELL_KEEPER.slice(0, 2), DAY, { id: 'rev-1', kind: 'baseline' }),
  revision([...BELL_KEEPER.slice(0, 4), { text: EARLIER_LINE }], 3 * HOUR, {
    id: 'rev-2',
    kind: 'manual',
    label: 'first draft, before Mira leaves',
    pinned: true,
  }),
  revision(BELL_KEEPER, 25 * MINUTE, { id: 'rev-3' }),
];

const highlight = (
  { id, color }: Pick<PdfAnnotation, 'id' | 'color'>,
  lines: readonly string[],
  rectOf: HollowmerePdf['rectOf'],
): PdfAnnotation => ({
  id,
  mediaId: HOLLOWMERE.mediaId,
  spaceId,
  kind: 'highlight',
  page: 1,
  rects: lines.map(rectOf),
  quote: lines.join(' '),
  color,
  author: 'me',
  createdAt: Date.now() - HOUR,
  updatedAt: Date.now() - HOUR,
});

const seedMedia = async (): Promise<void> => {
  const { blob, rectOf } = await buildHollowmerePdf();
  const now = Date.now();
  const item = { spaceId, mime: 'application/pdf' as const, blob, pageCount: HOLLOWMERE_PDF_PAGES };
  await db.media.bulkPut([
    {
      ...item,
      id: HOLLOWMERE.mediaId,
      name: 'Dynamic-Systems-Theory.pdf',
      size: 2_400_000,
      createdAt: now - 2 * DAY,
      updatedAt: now - HOUR,
      openedAt: now - HOUR,
    },
    {
      ...item,
      id: 'embodied-mind',
      name: 'The-Embodied-Mind.pdf',
      size: 6_100_000,
      createdAt: now - 3 * DAY,
      updatedAt: now - 3 * DAY,
    },
  ]);
  await db.pdfAnnotations.bulkPut([
    highlight({ id: 'mark-rule', color: 'yellow' }, [
      'A dynamic system is one whose state changes over time',
      'according to a fixed rule.',
    ], rectOf),
    {
      ...highlight({ id: 'mark-initial', color: 'blue' }, [
        'First, initial',
        'conditions matter: nearby starting points may diverge',
        'without limit.',
      ], rectOf),
      note: 'Use this for the author on why my model needs a warm-up window.',
    },
    highlight({ id: 'mark-history', color: 'green' }, [
      'Second, the rule itself may depend on history,',
      'so the past shapes the response of the present.',
    ], rectOf),
  ]);
};

const backup = (
  details: Pick<Backup, 'id' | 'kind' | 'label'>,
  age: number,
): Backup => ({
  ...details,
  when: Date.now() - age,
  scope: spaceId,
  format: 'archive-v3',
  size: 2_100_000,
  payload: new Blob(['{}'], { type: 'application/json' }),
});

export const seedHollowmereEmpty = async (): Promise<void> => {
  await db.spaces.bulkPut(spaces());
  await db.sections.bulkPut([...sections]);
};

export const seedHollowmere = async (): Promise<void> => {
  await seedHollowmereEmpty();
  await db.docs.bulkPut(docs());
  await db.notes.bulkPut(notes());
  await db.connections.bulkPut(connections());
  await db.citations.bulkPut([...citations]);
  await db.revisions.bulkPut(revisions());
  await db.backups.bulkPut([
    backup({ id: 'backup-1', kind: 'auto' }, 2 * MINUTE),
    backup(
      { id: 'backup-2', kind: 'manual', label: 'first draft, before Mira leaves' },
      4 * HOUR,
    ),
    backup({ id: 'backup-3', kind: 'auto' }, DAY),
  ]);
  await db.writerNotebooks.put({
    ...sampleWriterNotebook,
    ...metadata,
    id: HOLLOWMERE.notebookId,
    spaceId,
    title: 'Field notes',
  });
  await seedMedia();
};
