import { useTranslation } from 'react-i18next';
import { Button, ButtonBase, DownloadIcon, Eyebrow, Icon } from '@dopamindlabs/writer-ui';
import type { BackupRowProps } from './BackupsHistoryTable.types';
import { RestoreButton } from './RestoreButton';

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} kB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatRelativeTime = (
  when: number,
  t: (key: string) => string,
  now: number = Date.now(),
): string => {
  const diffSec = Math.max(0, Math.floor((now - when) / 1000));
  if (diffSec < 60) return t('settings.space.backups.justNow');
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${String(diffMin)} min ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${String(diffHr)} h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${String(diffDay)} d ago`;
  return new Date(when).toISOString().slice(0, 10);
};

export const BackupRow = ({ backup, onDownload, onDelete, onRestore }: BackupRowProps) => {
  const { t } = useTranslation('screens');
  return (
    <tr data-testid={`backup-row-${backup.id}`} className="border-b border-rule">
      <td className="py-2.5 font-sans text-[12px] text-ink">
        {formatRelativeTime(backup.when, t)}
      </td>
      <Eyebrow asChild tone="ink2">
        <td className="py-2.5">{t(`settings.space.backups.kind.${backup.kind}`)}</td>
      </Eyebrow>
      <td className="py-2.5 text-right font-sans text-[12px] text-ink-2">
        {formatBytes(backup.size)}
      </td>
      <td className="py-2.5 text-right">
        <div className="flex items-center justify-end gap-3 text-[12px]">
          <RestoreButton backup={backup} onRestore={onRestore} />
          <Button
            data-testid={`backup-row-${backup.id}-download`}
            kind="ghost"
            size="sm"
            onClick={() => {
              onDownload(backup);
            }}
          >
            <Icon icon={DownloadIcon} size="xs" />
            {t('settings.space.backups.download')}
          </Button>
          <ButtonBase
            data-testid={`backup-row-${backup.id}-delete`}
            onClick={() => {
              onDelete(backup);
            }}
            aria-label={t('settings.space.backups.delete')}
            className="text-ink-3 hover:text-ink"
          >
            {t('settings.space.backups.delete')}
          </ButtonBase>
        </div>
      </td>
    </tr>
  );
};
