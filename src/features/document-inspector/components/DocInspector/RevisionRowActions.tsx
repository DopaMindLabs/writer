import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pin, RotateCcw } from '@dopamindlabs/writer-ui/icons';
import { db } from '@/core/database/db';
import { updateReplicatedRow } from '@/core/sync/metadata/replicatedRowUpdate';
import type { Revision } from '@/core/database/schema';
import { restoreRevision } from '@/features/revisions/services';
import { appLogger } from '@/core/logging/appLogger';
import { ConfirmDialog } from '@dopamindlabs/writer-ui/ConfirmDialog';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { cn } from '@dopamindlabs/writer-ui/cn';

export const RevisionRowActions = ({ revision }: { revision: Revision }) => {
  const { t } = useTranslation('chrome');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const togglePin = (): void => {
    void updateReplicatedRow(db.revisions, revision.id, { pinned: !revision.pinned });
  };
  const restore = (): void => {
    void restoreRevision(revision.docId, revision.id).catch((err: unknown) => {
      appLogger.error('Failed to restore revision', err);
    });
  };
  return (
    <>
      <IconButton
        icon={Pin}
        label={t(revision.pinned ? 'inspector.history.unpin' : 'inspector.history.pin')}
        onClick={togglePin}
        className={cn('h-5 w-5', revision.pinned ? 'text-ink' : 'text-ink-4')}
      />
      <IconButton
        icon={RotateCcw}
        label={t('inspector.history.restore')}
        onClick={() => { setConfirmOpen(true); }}
        className="h-5 w-5 text-ink-4"
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t('versionModal.restoreTitle')}
        description={t('versionModal.restoreConfirm')}
        confirmLabel={t('versionModal.restore')}
        cancelLabel={t('versionModal.cancel')}
        confirmKind="dangerous"
        onConfirm={restore}
      />
    </>
  );
};
