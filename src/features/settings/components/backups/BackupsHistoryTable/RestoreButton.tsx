import { useTranslation } from 'react-i18next';
import { Button, Icon, RestoreIcon } from '@dopamindlabs/writer-ui';
import type { BackupRowProps } from './BackupsHistoryTable.types';

export const RestoreButton = ({ backup, onRestore }: Pick<BackupRowProps, 'backup' | 'onRestore'>) => {
  const { t } = useTranslation('screens');
  if (!onRestore) return null;
  return (
    <Button
      data-testid={`backup-row-${backup.id}-restore`}
      kind="ghost"
      size="sm"
      onClick={() => {
        onRestore(backup);
      }}
    >
      <Icon icon={RestoreIcon} size="xs" />
      {t('settings.space.backups.restore')}
    </Button>
  );
};
