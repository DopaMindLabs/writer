import { useCallback, useState } from 'react';
import { filePdfToBrainSpace } from '@/features/brain-space/services/filePdfToBrainSpace';
import { useUI } from '@/core/state/ui';

export const usePdfFiling = (spaceId: string) => {
  const focusNote = useUI((s) => s.focusNote);
  const [failed, setFailed] = useState(false);
  const dismiss = useCallback(() => { setFailed(false); }, []);
  const file = useCallback(async (mediaId: string, at?: { l: number; t: number }) => {
    dismiss();
    try {
      const note = await filePdfToBrainSpace({ spaceId, mediaId, at });
      focusNote(note.id);
      return true;
    } catch {
      setFailed(true);
      return false;
    }
  }, [spaceId, focusNote, dismiss]);

  return { file, failed, dismiss };
};
