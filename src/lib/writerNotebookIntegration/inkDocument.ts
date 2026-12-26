import {
  applyChanges, createDocument, parseDocument,
  type ChangeSet, type PaperDocument, type Stroke,
} from '@dopamindlabs/writer-paper/core';
import type { NotebookAsset, InkPage } from 'writer-notebook/core';
import { invariant } from '@/lib/invariant';
import { inkColour, inkToken } from './inkPalette';

export const INK_MIME = 'application/vnd.dopamindlabs.ink+json';
export const INK_LIMIT = 8 * 1024 * 1024;
const MAX_POINTS = 100_000;
export const MAX_STROKES = 25_000;

const checkStroke = (stroke: Stroke): Stroke => {
  invariant(stroke.id.length <= 256 && stroke.order < Number.MAX_SAFE_INTEGER, 'Invalid ink identity');
  invariant(stroke.style.width >= 0.1 && stroke.style.width <= 512, 'Invalid ink width');
  invariant(stroke.points.length <= MAX_POINTS && stroke.points.every(({ x, y }) =>
    Math.abs(x) <= 1e10 && Math.abs(y) <= 1e10), 'Stroke outside drawing limits');
  return stroke;
};

export const encodeStroke = (stroke: Stroke): Blob => {
  const style = { ...stroke.style, color: inkToken(stroke.style.color) };
  const blob = new Blob([JSON.stringify({ ...checkStroke(stroke), style })], { type: INK_MIME });
  invariant(blob.size <= INK_LIMIT, 'Stroke exceeds byte limit');
  return blob;
};

export const decodeStroke = async (asset: NotebookAsset): Promise<Stroke> => {
  invariant(asset.kind === 'ink' && asset.mime === INK_MIME && asset.blob.type === INK_MIME,
    'Invalid ink asset');
  invariant(asset.size === asset.blob.size && asset.size <= INK_LIMIT, 'Invalid ink size');
  const raw: unknown = JSON.parse(await asset.blob.text(), (key, value: unknown): unknown =>
    key === 'color' && typeof value === 'string' ? inkColour(value) : value);
  const doc = parseDocument(JSON.stringify({ version: 1, guide: 'off', strokes: [raw] }));
  const stroke = doc.strokes[0];
  invariant(stroke.id === asset.strokeId, 'Ink identity mismatch');
  return checkStroke(stroke);
};

export const readInk = async (page: InkPage, assets: readonly NotebookAsset[]): Promise<PaperDocument> => {
  invariant(['off', 'ruled', 'grid'].includes(page.guide), 'Invalid ink guide');
  const rows = assets.filter((row) => row.pageId === page.id && row.notebookId === page.notebookId);
  invariant(rows.length <= MAX_STROKES, 'Too many strokes');
  const put = await Promise.all(rows.map(decodeStroke));
  return applyChanges(createDocument(page.guide), { put, remove: [] });
};

export const importInk = async (file: Blob): Promise<PaperDocument> => {
  invariant(file.size <= 32 * 1024 * 1024, 'File too large');
  const doc = parseDocument(await file.text());
  invariant(doc.strokes.length <= MAX_STROKES, 'Too many strokes');
  doc.strokes.forEach(checkStroke);
  return doc;
};

export const inkDiff = (from: PaperDocument, to: PaperDocument): ChangeSet => {
  const current = new Map(from.strokes.map((s) => [s.id, s]));
  const next = new Set(to.strokes.map(({ id }) => id));
  return {
    put: to.strokes.filter((s) => JSON.stringify(current.get(s.id)) !== JSON.stringify(s)),
    remove: from.strokes.map(({ id }) => id).filter((id) => !next.has(id)),
    ...(from.guide === to.guide ? {} : { guide: to.guide }),
  };
};
