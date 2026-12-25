import { NoteKind, NoteLayout } from '@/core/database/schema';
import type { NoteTypeDescriptor } from './types';

const descriptor: NoteTypeDescriptor = {
  kind: NoteKind.Source,
  label: 'Source',
  layout: NoteLayout.Text,
  version: '1.0.0',
  toolbarOrder: 50,
};

export default descriptor;
