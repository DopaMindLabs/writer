import type { PaperController, PaperDocument, PaperState } from '@dopamindlabs/writer-paper';
import { vi } from 'vitest';
import { inkColour } from '@/lib/writerNotebookIntegration/inkPalette';

export const inkController = (initial: Partial<PaperState> = {}) => {
  const view = { x: 0, y: 0, zoom: 1 };
  const brushes = {
    pen: { color: inkColour('ink'), width: 3, opacity: 1 },
    pencil: { color: inkColour('ink-3'), width: 2, opacity: 0.8 },
    highlighter: { color: inkColour('hl-yellow'), width: 22, opacity: 0.8 },
  };
  const state: PaperState = {
    tool: 'pen', guide: 'off', readOnly: false, fingerDrawing: false,
    palmRejection: true, theme: 'light', brushes, selection: [], canUndo: true, canRedo: false,
    ...initial,
  };
  const doc: PaperDocument = {
    version: 1, guide: state.guide,
    strokes: [{ id: 'dot', order: 0, brush: 'pen', points: [{ x: 0, y: 0 }], style: brushes.pen }],
  };
  return {
    getState: () => state, getDocument: () => doc, getBrush: (brush) => brushes[brush], getViewport: () => view,
    on: () => () => {}, destroy: vi.fn(), loadDocument: vi.fn(), applyExternal: vi.fn(),
    setTool: vi.fn(), setBrush: vi.fn(), setGuide: vi.fn(), setFingerDrawing: vi.fn(),
    setPalmRejection: vi.fn(), setDisplayPalette: vi.fn(), setReadOnly: vi.fn(), setTheme: vi.fn(),
    setViewport: vi.fn(), fitToContent: vi.fn(), select: vi.fn(), moveSelection: vi.fn(),
    deleteSelection: vi.fn(), cancelGesture: vi.fn(), undo: vi.fn(() => true), redo: vi.fn(() => false),
  } satisfies PaperController;
};

export const menuActions = () => ({ replace: vi.fn(), onInvalid: vi.fn(), saveCopy: vi.fn() });
