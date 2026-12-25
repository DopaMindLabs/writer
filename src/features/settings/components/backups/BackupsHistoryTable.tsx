import { useTranslation } from 'react-i18next';
import type { Backup } from '@/core/database/schema';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { TypographyLabel } from '@dopamindlabs/writer-ui/typography';
import { BackupRow } from './BackupsHistoryTable/BackupRow';

interface BackupsHistoryTableProps {
  backups: Backup[];
  onDownload: (backup: Backup) => void;
  onDelete: (backup: Backup) => void;
  onRestore?: (backup: Backup) => void;
}

export const BackupsHistoryTable = ({
  backups,
  onDownload,
  onDelete,
  onRestore,
}: BackupsHistoryTableProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="mt-6">
      <TypographyLabel asChild>
        <h3>{t('settings.space.backups.historyTitle')}</h3>
      </TypographyLabel>
      {backups.length === 0 ? (
        <EmptyState caption={t('settings.space.backups.empty')} />
      ) : (
        <table
          data-testid="backups-history"
          className="mt-3 w-full border-collapse text-[13px]"
        >
          <thead>
            <Eyebrow asChild tone="ink3">
              <tr className="border-b border-rule">
                <th className="py-2 text-left font-normal">
                  {t('settings.space.backups.columns.when')}
                </th>
                <th className="py-2 text-left font-normal">
                  {t('settings.space.backups.columns.kind')}
                </th>
                <th className="py-2 text-right font-normal">
                  {t('settings.space.backups.columns.size')}
                </th>
                <th className="py-2 text-right font-normal">
                  {t('settings.space.backups.columns.actions')}
                </th>
              </tr>
            </Eyebrow>
          </thead>
          <tbody>
            {backups.map((b) => (
              <BackupRow
                key={b.id}
                backup={b}
                onDownload={onDownload}
                onDelete={onDelete}
                onRestore={onRestore}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
