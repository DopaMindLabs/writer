import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useBackups, useRestoreBackup } from '@/features/backups';
import { db } from '@/core/database/db';
import type { Backup, Space } from '@/core/database/schema';
import { TabHeader } from '@/features/settings';
import {
  BackupsHistoryTable,
  BackupsToolbar,
  FileRestoreHint,
  RestoreBackupDialog,
} from '@/features/settings/space';
import { createSpaceBackup } from '@/features/backups/storage';
import { backupFilename } from '@/features/backups/archive';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';
import { errorMessage } from '@/shared/utils/errorMessage';
import { BackupsStatus } from './BackupsStatus';

export const BackupsTab = ({ space }: { space: Space }) => {
  const downloadBlob = useFileDownload();
  const { t } = useTranslation('screens');
  const backups = useBackups(space.id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const restore = useRestoreBackup(space);

  const handleSnapshot = async () => {
    setBusy(true);
    setError(null);
    try {
      const { backup, filename } = await createSpaceBackup(space.id);
      await downloadBlob(backup.payload, filename);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = (backup: Backup) => {
    void downloadBlob(backup.payload, backupFilename(space.name, backup.when));
  };

  const handleDelete = async (backup: Backup) => {
    const ok = window.confirm(t('settings.space.backups.deleteConfirm'));
    if (!ok) return;
    await db.backups.delete(backup.id);
  };

  return (
    <section data-testid="space-settings-tab-backups">
      <TabHeader
        titleKey="settings.space.backups.title"
        subtitleKey="settings.space.backups.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />

      <BackupsToolbar busy={busy} onSnapshot={() => void handleSnapshot()} />

      <BackupsStatus
        snapshotError={error}
        restoreError={restore.error}
        restored={restore.restored}
      />

      <BackupsHistoryTable
        backups={backups}
        onDownload={handleDownload}
        onDelete={(b) => void handleDelete(b)}
        onRestore={restore.request}
      />

      <FileRestoreHint />

      <RestoreBackupDialog
        open={restore.pending !== null}
        busy={restore.busy}
        onOpenChange={restore.handleOpenChange}
        onConfirm={() => void restore.handleConfirm()}
      />
    </section>
  );
};
