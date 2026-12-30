import { NoteLayout } from '@/core/database/schema';
import { resolveNoteLayout } from '@/features/brain-space/data/note-types';
import { assertNever } from '@/shared/utils/invariant';
import type { NoteCardContentProps } from './BrainSpaceNote.types';
import { TextCardContent } from './TextCardContent';
import { ImageCardContent } from './ImageCardContent';

export const NoteCardContent = (props: NoteCardContentProps) => {
  const layout = resolveNoteLayout(props.note);
  switch (layout) {
    case NoteLayout.Text:
      return <TextCardContent {...props} />;
    case NoteLayout.Image:
      return <ImageCardContent {...props} />;
    default:
      return assertNever(layout);
  }
};
