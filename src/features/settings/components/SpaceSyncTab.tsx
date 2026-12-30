import { useTranslation } from 'react-i18next';
import type { Space } from '@/core/database/schema';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { EmptyState } from '@dopamindlabs/writer-ui/EmptyState';
import { StatusGlyph } from '@dopamindlabs/writer-ui/StatusGlyph';
import { useSyncFolder } from '@/core/sync/folder-sync/useSyncFolder';
import { useDefaultInterval } from '@/core/sync/hooks/useDefaultInterval';
import { useSpaceInterval } from '@/core/sync/hooks/useSpaceInterval';
import { useSyncHistory } from '@/core/sync/hooks/useSyncHistory';
import { useFolderSyncActions } from '@/core/sync/folder-sync/useFolderSyncActions';
import { setSpaceIntervalMin } from '@/core/sync/folder-sync/folderSync';
import { IntervalSelector } from '@/features/settings/components/sync/IntervalSelector';
import { SyncFolderRow } from '@/features/settings/components/sync/SyncFolderRow';
import { SyncRunRow } from '@/features/settings/components/sync/SyncRunRow';
import { SyncHistoryTable } from '@/features/settings/components/sync/SyncHistoryTable';
import { SyncPermissionHint } from '@/features/settings/components/sync/SyncPermissionHint';
import { intervalLabel } from '@/features/settings/components/sync/syncFormat';

export const SpaceSyncTab = ({ space }: { space: Space }) => {
  const { t } = useTranslation('screens');
  const { supported, folderName } = useSyncFolder();
  const defaultInterval = useDefaultInterval();
  const { own } = useSpaceInterval(space.id);
  const history = useSyncHistory(space.id);
  const { busy, error, choose, sync } = useFolderSyncActions(space.id);

  return (
    <section data-testid="space-settings-tab-sync">
      <TabHeader
        titleKey="settings.space.sync.title"
        subtitleKey="settings.space.sync.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />

      {!supported ? (
        <EmptyState caption={t('settings.sync.unsupportedBody')} />
      ) : (
        <>
          <SyncPermissionHint folderName={folderName} />
          <SyncFolderRow
            folderName={folderName}
            hint={t('settings.space.sync.folderHint')}
            onChoose={() => void choose()}
          />
          <SettingRow
            label={t('settings.sync.intervalLabel')}
            hint={t('settings.space.sync.intervalHint')}
          >
            <IntervalSelector
              value={own}
              onChange={(v) => void setSpaceIntervalMin(space.id, v)}
              inheritLabel={t('settings.sync.intervalDefault', {
                label: intervalLabel(defaultInterval, t),
              })}
              ariaLabel={t('settings.sync.intervalLabel')}
            />
          </SettingRow>
          <SyncRunRow
            busy={busy}
            disabled={!folderName}
            idleLabel={t('settings.space.sync.syncNow')}
            onSync={() => void sync()}
          />
          {error ? (
            <StatusGlyph kind="error" role="alert" className="mt-3">
              {t('settings.sync.syncFailed', { message: error })}
            </StatusGlyph>
          ) : null}
          <SyncHistoryTable entries={history} />
        </>
      )}
    </section>
  );
};
