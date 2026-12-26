import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderChips } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const ExportPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.export.title"
        subtitleKey="settings.export.subtitle"
      />
      <SettingRow
        label={t('settings.export.formatLabel')}
        hint={t('settings.export.formatHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.export.formats.markdown'),
            t('settings.export.formats.html'),
            t('settings.export.formats.pdf'),
            t('settings.export.formats.docx'),
            t('settings.export.formats.latex'),
          ]}
          active={0}
        />
      </SettingRow>
      <SettingRow
        label={t('settings.export.importLabel')}
        hint={t('settings.export.importHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.export.importOptions.bundle'),
            t('settings.export.importOptions.markdown'),
            t('settings.export.importOptions.obsidian'),
          ]}
          active={0}
        />
      </SettingRow>
    </section>
  );
};
