import {
  currentPrincipal,
  newEntityMetadata,
} from '@/lib/writerSyncIntegration/writerEntityMetadata';
import { db } from '@/core/database/db';
import { newId } from '@/shared/utils/ids';
import { invariant } from '@/shared/utils/invariant';
import { getNoteType } from '@/features/brain-space/data/note-types';
import { NoteKind, NoteState, type Note } from '@/core/database/schema';

const CARD_W = 184;
const CARD_H = 80;

const readerPosition = async (spaceId: string) => {
  const count = await db.notes.where('spaceId').equals(spaceId).count();
  const offset = 24 + (count * 24) % 240;
  return { l: offset, t: offset };
};

/**
 * Files a library PDF into the brain space as a pdf card: a Note anchored to the
 * media item through `mediaId`, placed at the given canvas point. The single
 * code path for filing — both the reader's "add to brain space" and dragging a
 * library row onto the canvas land here — so the card is built one way.
 */
export const filePdfToBrainSpace = async (input: {
  spaceId: string;
  mediaId: string;
  at?: { l: number; t: number };
}): Promise<Note> => {
  invariant(input.spaceId.length > 0, 'filePdfToBrainSpace: spaceId required');
  invariant(input.mediaId.length > 0, 'filePdfToBrainSpace: mediaId required');
  const principal = await currentPrincipal();
  return db.transaction('rw', db.media, db.notes, async () => {
    const item = await db.media.get(input.mediaId);
    invariant(item?.spaceId === input.spaceId, 'PDF unavailable in this space');
    const at = input.at ?? await readerPosition(input.spaceId);
    const note: Note = {
      ...newEntityMetadata(input.spaceId, principal),
      id: newId(),
      spaceId: input.spaceId,
      l: Math.max(0, Math.round(at.l)),
      t: Math.max(0, Math.round(at.t)),
      w: CARD_W,
      h: CARD_H,
      kind: NoteKind.Pdf,
      state: NoteState.User,
      body: '',
      mediaId: item.id,
      createdAt: Date.now(),
      typeVersion: getNoteType(NoteKind.Pdf).version,
    };
    await db.notes.add(note);
    return note;
  });
};
