import { createContext, useContext } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { deleteMark, projectMarks, saveMark, type PageFrame } from '@dopamindlabs/writer-pdf/zotero';
import type { Mark, Paper } from '@dopamindlabs/writer-pdf/library';
import type { PdfAnnotation, PdfAnnotationKind } from '@/db/schema';
import type { HighlightColor } from '@/theme/tokens';
import { research, writerPapers } from '@/lib/media/research';

export const useResearchPaper = (id?: string, spaceId?: string) => {
  const result = useLiveQuery(async () => (id ? writerPapers.read(id) : undefined), [id, spaceId]);
  return result && result.id === id && result.scope === spaceId ? result : undefined;
};
const colours: Record<HighlightColor, string> = {
  yellow: '#ffd400',
  pink: '#ff8cbe',
  blue: '#2ea8e5',
  green: '#5fb236',
  ash: '#af72fa',
};
const tone = (colour: string): HighlightColor =>
  (Object.entries(colours).find(([, hex]) => hex === colour)?.[0] as HighlightColor | undefined) ?? 'yellow';
const textMark = (m: Mark): m is Mark & { kind: PdfAnnotationKind } =>
  m.kind === 'highlight' || m.kind === 'underline' || m.kind === 'strikethrough';
const converted = (p: Paper, marks: Mark[]): PdfAnnotation[] =>
  marks
    .filter(textMark)
    .filter((m) => m.rects.length)
    .map((m) => ({
      ...m,
      mediaId: p.id,
      spaceId: p.scope,
      author: 'Zotero',
      updatedAt: m.createdAt,
      color: tone(m.color),
    }));

interface Context {
  paper: Paper;
  frames: PageFrame[];
  canWrite: boolean;
}
export const LinkedContext = createContext<Context | null>(null);
export const useLinkedMarks = (id?: string) => {
  const context = useContext(LinkedContext);
  if (!context || context.paper.id !== id) return;
  const { paper, frames, canWrite } = context;
  const marks = projectMarks(paper, frames);
  const find = (key: string) => {
    const entry = marks.find((m) => m.id === key);
    if (!entry) throw new Error('Missing mark');
    return entry;
  };
  const save = async (m: Mark, colour?: HighlightColor) => {
    if (!canWrite && m.kind !== 'strikethrough') throw new Error('Zotero write permission required');
    const mark = colour ? { ...m, color: colours[colour] } : m;
    await research.change(paper.id, (s) => saveMark(s, mark, frames[m.page - 1]));
  };
  const remove = async (key: string) => {
    const mark = find(key);
    if (
      mark.remoteKey &&
      (!canWrite || !window.confirm('Delete this annotation from Zotero? You can recover it for 30 days.'))
    )
      return;
    await research.change(paper.id, (s) => deleteMark(s, mark, true));
  };
  return {
    annotations: converted(paper, marks),
    save,
    remove,
    recolor: (key: string, color: HighlightColor) => save(find(key), color),
    setNote: (key: string, note: string) => save({ ...find(key), note }),
  };
};
