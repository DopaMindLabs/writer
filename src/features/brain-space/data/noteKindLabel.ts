import type { NoteKind } from '@/core/database/schema';
import { listNoteTypes } from './note-types';

export const NOTE_KIND_LABEL = Object.fromEntries(
  listNoteTypes().map((t) => [t.kind, t.label]),
) as Record<NoteKind, string>;
