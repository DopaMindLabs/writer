import { useTranslation } from 'react-i18next';
import type { SyncEntry } from '@/core/database/schema';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { TypographyLabel } from '@dopamindlabs/writer-ui/typography';
import { SyncHistoryRow } from './SyncHistoryTable/SyncHistoryRow';

interface SyncHistoryTableProps {
  entries: SyncEntry[];
  showSpace?: boolean;
  spaceNames?: Record<string, string>;
}

export const SyncHistoryTable = ({
  entries,
  showSpace = false,
  spaceNames = {},
}: SyncHistoryTableProps) => {
  const { t } = useTranslation('screens');

  return (
    <div className="mt-6">
      <TypographyLabel asChild>
        <h3>{t('settings.sync.historyTitle')}</h3>
      </TypographyLabel>
      {entries.length === 0 ? (
        <EmptyState caption={t('settings.sync.historyEmpty')} />
      ) : (
        <table
          data-testid="sync-history"
          className="mt-3 w-full border-collapse text-[13px]"
        >
          <thead>
            <Eyebrow asChild tone="ink3">
              <tr className="border-b border-rule">
                <th className="py-2 text-left font-normal">
                  {t('settings.sync.columns.when')}
                </th>
                {showSpace ? (
                  <th className="py-2 text-left font-normal">
                    {t('settings.sync.columns.space')}
                  </th>
                ) : null}
                <th className="py-2 text-left font-normal">
                  {t('settings.sync.columns.kind')}
                </th>
                <th className="py-2 text-right font-normal">
                  {t('settings.sync.columns.size')}
                </th>
                <th className="py-2 text-right font-normal">
                  {t('settings.sync.columns.status')}
                </th>
              </tr>
            </Eyebrow>
          </thead>
          <tbody>
            {entries.map((e) => (
              <SyncHistoryRow
                key={e.id}
                entry={e}
                showSpace={showSpace}
                spaceNames={spaceNames}
              />
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};
