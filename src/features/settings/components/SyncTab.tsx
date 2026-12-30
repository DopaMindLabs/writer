import { useTranslation } from 'react-i18next';
import { TabHeader } from './TabHeader';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { StatusGlyph } from '@dopamindlabs/writer-ui/StatusGlyph';
import { useSyncFolder } from '@/core/sync/folder-sync/useSyncFolder';
import { useDefaultInterval } from '@/core/sync/hooks/useDefaultInterval';
import { useSyncHistory } from '@/core/sync/hooks/useSyncHistory';
import { useSpaces } from '@/features/spaces';
import { useFolderSyncActions } from '@/core/sync/folder-sync/useFolderSyncActions';
import { setDefaultIntervalMin } from '@/core/sync/folder-sync/folderSync';
import { IntervalSelector } from '@/features/settings/components/sync/IntervalSelector';
import { SyncFolderRow } from '@/features/settings/components/sync/SyncFolderRow';
import { SyncRunRow } from '@/features/settings/components/sync/SyncRunRow';
import { SyncHistoryTable } from '@/features/settings/components/sync/SyncHistoryTable';
import { SyncResultsTable } from '@/features/settings/components/sync/SyncResultsTable';
import { SyncPermissionHint } from '@/features/settings/components/sync/SyncPermissionHint';

const SyncTabConnected = () => {
  const { t } = useTranslation('screens');
  const { folderName, lastSyncedAt } = useSyncFolder();
  const defaultInterval = useDefaultInterval();
  const history = useSyncHistory();
  const spaces = useSpaces();
  const { busy, error, results, choose, disconnect, sync } =
    useFolderSyncActions();
  const spaceNames = Object.fromEntries(spaces.map((s) => [s.id, s.name]));

  return (
    <>
      <SyncPermissionHint folderName={folderName} />
      <SyncFolderRow
        folderName={folderName}
        hint={t('settings.sync.folderHint')}
        onChoose={() => void choose()}
        onDisconnect={() => void disconnect()}
      />
      <SettingRow
        label={t('settings.sync.intervalLabel')}
        hint={t('settings.sync.intervalHint')}
      >
        <IntervalSelector
          value={defaultInterval}
          onChange={(v) => void setDefaultIntervalMin(v)}
          ariaLabel={t('settings.sync.intervalLabel')}
        />
      </SettingRow>
      <SyncRunRow
        busy={busy}
        disabled={!folderName}
        idleLabel={t('settings.sync.syncNowAll')}
        onSync={() => void sync()}
        lastSyncedAt={lastSyncedAt}
      />
      {error ? (
        <StatusGlyph kind="error" role="alert" className="mt-3">
          {t('settings.sync.syncFailed', { message: error })}
        </StatusGlyph>
      ) : null}
      {results ? <SyncResultsTable results={results} /> : null}
      <SyncHistoryTable entries={history} showSpace spaceNames={spaceNames} />
    </>
  );
};

export const SyncTab = () => {
  const { t } = useTranslation('screens');
  const { supported } = useSyncFolder();

  return (
    <section>
      <TabHeader
        titleKey="settings.sync.title"
        subtitleKey="settings.sync.subtitle"
      />
      {supported ? (
        <SyncTabConnected />
      ) : (
        <EmptyState
          title={t('settings.sync.unsupportedTitle')}
          caption={t('settings.sync.unsupportedBody')}
        />
      )}
    </section>
  );
};
