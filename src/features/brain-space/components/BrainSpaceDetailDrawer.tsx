import { useTranslation } from 'react-i18next';
import {
  DialogPrimitiveContent,
  DialogPrimitiveDescription,
  DialogPrimitiveOverlay,
  DialogPrimitivePortal,
  DialogPrimitiveRoot,
  DialogPrimitiveTitle,
} from '@dopamindlabs/writer-ui/Dialog.primitives';
import { db } from '@/core/database/db';
import { useUI } from '@/core/state/ui';
import { useEncryptedLiveQuery } from '@/shared/hooks/useEncryptedLiveQuery';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { DrawerBody } from './BrainSpaceDetailDrawer/DrawerBody';

interface BrainSpaceDetailDrawerProps {
  spaceId: string;
}

export const BrainSpaceDetailDrawer = ({ spaceId }: BrainSpaceDetailDrawerProps) => {
  const { t } = useTranslation('screens');
  const detailNoteId = useUI((s) => s.detailNoteId);
  const closeDetail = useUI((s) => s.closeDetail);
  const focusNote = useUI((s) => s.focusNote);
  const openDetail = useUI((s) => s.openDetail);

  const note = useEncryptedLiveQuery(
    () => (detailNoteId ? db.notes.get(detailNoteId) : undefined),
    [detailNoteId],
    undefined,
  );

  const open = Boolean(detailNoteId && note);

  return (
    <DialogPrimitiveRoot
      open={open}
      onOpenChange={(next) => {
        if (!next) closeDetail();
      }}
    >
      <DialogPrimitivePortal>
        <DialogPrimitiveOverlay
          className="fixed inset-0 z-40 bg-scrim-drawer data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        />
        <DialogPrimitiveContent
          data-testid="brain-detail-drawer"
          className={cn(
            'fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-rule bg-paper shadow-overlay-drawer',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right',
          )}
        >
          <DialogPrimitiveTitle className="sr-only">
            {t('brainSpace.drawer.title')}
          </DialogPrimitiveTitle>
          <DialogPrimitiveDescription className="sr-only">
            {t('brainSpace.drawer.description')}
          </DialogPrimitiveDescription>
          {note ? (
            <DrawerBody
              note={note}
              spaceId={spaceId}
              onFocusNote={(id) => {
                focusNote(id);
                openDetail(id);
              }}
              onClose={closeDetail}
            />
          ) : null}
        </DialogPrimitiveContent>
      </DialogPrimitivePortal>
    </DialogPrimitiveRoot>
  );
};
