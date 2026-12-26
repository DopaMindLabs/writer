import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';
import { useTranslation } from 'react-i18next';
import { useImportSpace } from '@/features/backups';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { ComingSoonRow } from '@/features/settings/components/ComingSoonRow';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { StatusGlyph } from '@dopamindlabs/writer-ui/StatusGlyph';
import { StoragePersistenceRow } from '@/features/settings/tabs/StoragePersistenceRow';

export const ExportImportTab = () => {
  const { t } = useTranslation('screens');
  const { busy, error, importFile } = useImportSpace();

  return (
    <section data-testid="settings-export-import">
      <TabHeader
        titleKey="settings.export.title"
        subtitleKey="settings.export.subtitle"
      />

      <SettingRow
        data-testid="settings-import-space"
        label={t('settings.export.importSpaceLabel')}
        hint={t('settings.export.importSpaceHint')}
      >
        <FileInputTrigger
          data-testid="settings-import-file-input"
          aria-label={t('settings.export.importSpaceLabel')}
          accept=".zip,application/zip"
          disabled={busy}
          onPick={([file]) => { void importFile(file); }}
        >
          {(open) => (
            <Button data-testid="settings-import-button" size="sm" disabled={busy} onClick={open}>
              {busy
                ? t('settings.export.importing')
                : t('settings.export.importChooseFile')}
            </Button>
          )}
        </FileInputTrigger>
      </SettingRow>

      <div role="status" aria-live="polite">
        {error && (
          <StatusGlyph kind="error" role="alert" className="mt-3">
            {t('settings.export.importFailed', { message: error })}
          </StatusGlyph>
        )}
      </div>

      <StoragePersistenceRow />

      <ComingSoonRow
        label={t('settings.export.comingSoonLabel')}
        hint={t('settings.export.comingSoonHint')}
        tooltip={t('settings.export.comingSoonTooltip')}
      />
    </section>
  );
};
