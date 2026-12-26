import type { Note } from '@/core/database/schema';
import { NoteTitle } from './NoteTitle';
import { NoteBody } from './NoteBody';

interface NoteContentProps {
  note: Note;
  isSeedPrompt: boolean;
  editing: 'none' | 'title' | 'body';
  setEditing: (v: 'none' | 'title' | 'body') => void;
  draftTitle: string;
  setDraftTitle: (v: string) => void;
  commitTitle: () => void;
  draftBody: string;
  setDraftBody: (v: string) => void;
  commitBody: () => void;
}

export const NoteContent = ({
  note,
  isSeedPrompt,
  editing,
  setEditing,
  draftTitle,
  setDraftTitle,
  commitTitle,
  draftBody,
  setDraftBody,
  commitBody,
}: NoteContentProps) => (
  <>
    <NoteTitle
      note={note}
      editing={editing === 'title'}
      draftTitle={draftTitle}
      setDraftTitle={setDraftTitle}
      onStartEdit={() => { setEditing('title'); }}
      onCommit={commitTitle}
      onCancel={() => {
        setDraftTitle(note.title ?? '');
        setEditing('none');
      }}
    />
    <NoteBody
      note={note}
      editing={editing === 'body'}
      isSeedPrompt={isSeedPrompt}
      draftBody={draftBody}
      setDraftBody={setDraftBody}
      onStartEdit={() => { setEditing('body'); }}
      onCommit={commitBody}
      onCancel={() => {
        setDraftBody(note.body);
        setEditing('none');
      }}
    />
  </>
);
