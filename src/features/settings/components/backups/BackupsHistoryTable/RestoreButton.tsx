import { useTranslation } from 'react-i18next';
import { isRestorableBackup } from '@/features/backups';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { Button } from '@dopamindlabs/writer-ui/Button';
import type { BackupRowProps } from './BackupsHistoryTable.types';

export const RestoreButton = ({ backup, onRestore }: Pick<BackupRowProps, 'backup' | 'onRestore'>) => {
  const { t } = useTranslation('screens');
  if (!onRestore) return null;
  const restorable = isRestorableBackup(backup);
  return (
    <Button
      data-testid={`backup-row-${backup.id}-restore`}
      kind="ghost"
      size="sm"
      disabled={!restorable}
      title={
        restorable ? undefined : t('settings.space.backups.restoreUnavailable')
      }
      onClick={() => {
        onRestore(backup);
      }}
    >
      <Icon icon="restore" size="xs" />
      {t('settings.space.backups.restore')}
    </Button>
  );
};
