import { useTranslation } from 'react-i18next';
import { NoteState, type Note } from '@/core/database/schema';
import { getNoteLayoutConfig } from '@/features/brain-space/data/note-types';
import { MAX_NOTE_IMAGES } from '@/features/brain-space/data/note-attachments';

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const;

export const useNoteView = (note: Note, attachmentCount: number) => {
  const { t } = useTranslation('screens');
  const caps = getNoteLayoutConfig(note);
  const isSeedPrompt = note.state === NoteState.SeedPrompt;
  const isSeedFetched = note.state === NoteState.SeedFetched;
  const dayKey = DAY_KEYS[new Date(note.createdAt).getDay()];
  return {
    caps,
    dayChip: t(`brainSpace.note.days.${dayKey}`),
    isSeedPrompt,
    isSeedFetched,
    isSeed: isSeedPrompt || isSeedFetched,
    canAddImage: caps.allowsImages && attachmentCount < MAX_NOTE_IMAGES,
  };
};
