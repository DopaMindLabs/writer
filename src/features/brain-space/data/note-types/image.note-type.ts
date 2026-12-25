import { NoteKind, NoteLayout } from '@/core/database/schema';
import { TemplateStage } from '@/features/templates/data';
import type { NoteTypeDescriptor } from './types';

const descriptor: NoteTypeDescriptor = {
  kind: NoteKind.Image,
  label: 'image',
  layout: NoteLayout.Image,
  version: '1.0.0',
  stage: TemplateStage.Beta,
  toolbarOrder: 110,
};

export default descriptor;
