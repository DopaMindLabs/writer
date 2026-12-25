import { useEffect, useState } from 'react';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/replicatedRowUpdate';
import { NoteState, type Note } from '@/core/database/schema';

export const useNoteEditing = (note: Note) => {
  const [editing, setEditing] = useState<'none' | 'title' | 'body'>('none');
  const [draftBody, setDraftBody] = useState(note.body);
  const [draftTitle, setDraftTitle] = useState(note.title ?? '');

  useEffect(() => {
    if (editing !== 'body') setDraftBody(note.body);
  }, [note.body, editing]);

  useEffect(() => {
    if (editing !== 'title') setDraftTitle(note.title ?? '');
  }, [note.title, editing]);

  const maybePromote = async () => {
    if (note.state !== NoteState.User) {
      await updateReplicatedRow(db.notes, note.id, { state: NoteState.User });
    }
  };

  const commitBody = async () => {
    setEditing('none');
    if (draftBody !== note.body) {
      await updateReplicatedRow(db.notes, note.id, { body: draftBody });
      await maybePromote();
    }
  };

  const commitTitle = async () => {
    setEditing('none');
    const next = draftTitle.trim() || undefined;
    if (next !== note.title) {
      await updateReplicatedRow(db.notes, note.id, { title: next });
      await maybePromote();
    }
  };

  return {
    editing,
    setEditing,
    draftBody,
    setDraftBody,
    draftTitle,
    setDraftTitle,
    commitBody,
    commitTitle,
  };
};
