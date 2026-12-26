import type { Note, NoteAttachment } from '@/core/database/schema';
import type { NoteLayoutConfig } from '@/features/brain-space/data/note-types';
import { useNoteEditing } from './useNoteEditing';

export interface NoteCardContentProps {
  note: Note;
  caps: NoteLayoutConfig;
  isSeedPrompt: boolean;
  editing: ReturnType<typeof useNoteEditing>;
  attachments: NoteAttachment[];
  canAddImage: boolean;
  onAddImages: (files: File[]) => void;
  onRemoveImage: (id: string) => void;
  onOpenImage: (index: number) => void;
}
