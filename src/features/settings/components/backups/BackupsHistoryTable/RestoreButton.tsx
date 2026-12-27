import { useTranslation } from 'react-i18next';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { Button } from '@dopamindlabs/writer-ui/Button';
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
      <Icon icon="restore" size="xs" />
      {t('settings.space.backups.restore')}
    </Button>
  );
};
