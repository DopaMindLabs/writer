export type {
  PdfRect,
  AnnotationKind,
  SelectionCapture,
  AnnotatorAnnotation,
  PdfSelectionCapture,
} from './core/types';
export {
  rectToNormalized,
  normalizedToPixels,
  clientRectsToNormalized,
  buildSelectionCapture,
} from './core/geometry';
export { resolveSelectionPage } from './core/selection';
export { useTextSelection } from './useTextSelection';
export { useAnnotator } from './useAnnotator';
export type { Annotator, AnnotatorCallbacks } from './useAnnotator';
export { AnnotationLayer } from './AnnotationLayer';
export { AnnotationMark } from './AnnotationMark';
export { swatchRecipe, borderRecipe } from './swatchRecipe';
export { AnnotationList } from './AnnotationList';
export type { AnnotationListProps } from './AnnotationList';
export { SelectionStrip } from './SelectionStrip';
export type { SelectionStripProps } from './SelectionStrip';
export { computeStripPosition } from './stripPosition';
export type { StripPosition } from './stripPosition';
export type { StripColor, SelectionStripLabels } from './stripLabels';
export { SelectionStripNoteEditor } from './SelectionStripNoteEditor';
export type { SelectionStripNoteEditorProps } from './SelectionStripNoteEditor';
