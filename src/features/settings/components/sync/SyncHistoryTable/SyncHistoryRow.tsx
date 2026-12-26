import { useTranslation } from 'react-i18next';
import type { SyncEntry } from '@/core/database/schema';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { StatusBadge } from '@dopamindlabs/writer-ui/StatusBadge';
import { formatBytes, formatRelativeTime } from '@/features/settings/components/sync/syncFormat';

interface SyncHistoryRowProps {
  entry: SyncEntry;
  showSpace: boolean;
  spaceNames: Record<string, string>;
}

export const SyncHistoryRow = ({ entry, showSpace, spaceNames }: SyncHistoryRowProps) => {
  const { t } = useTranslation('screens');
  return (
    <tr data-testid={`sync-row-${entry.id}`} className="border-b border-rule">
      <td className="py-2.5 font-sans text-[12px] text-ink">
        {formatRelativeTime(entry.when, t)}
      </td>
      {showSpace ? (
        <td className="py-2.5 text-[13px] text-ink">
          {spaceNames[entry.spaceId] ?? entry.spaceId}
        </td>
      ) : null}
      <Eyebrow asChild tone="ink2">
        <td className="py-2.5">{t(`settings.sync.kind.${entry.kind}`)}</td>
      </Eyebrow>
      <td className="py-2.5 text-right font-sans text-[12px] text-ink-2">
        {entry.status === 'ok' ? formatBytes(entry.size) : '—'}
      </td>
      <td className="py-2.5 text-right">
        <StatusBadge kind={entry.status === 'ok' ? 'success' : 'error'}>
          {t(`settings.sync.status.${entry.status}`)}
        </StatusBadge>
        {entry.status === 'error' && entry.error ? (
          <span className="ml-2 font-sans text-[12px] text-ink-3">
            {entry.error}
          </span>
        ) : null}
      </td>
    </tr>
  );
};
