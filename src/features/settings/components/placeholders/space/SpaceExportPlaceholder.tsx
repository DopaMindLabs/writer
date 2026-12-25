import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderChips } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const SpaceExportPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.space.export.title"
        subtitleKey="settings.space.export.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />
      <SettingRow
        label={t('settings.space.export.formatLabel')}
        hint={t('settings.space.export.formatHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.space.export.formats.markdown'),
            t('settings.space.export.formats.html'),
            t('settings.space.export.formats.pdf'),
            t('settings.space.export.formats.latex'),
          ]}
          active={0}
        />
      </SettingRow>
      <SettingRow label={t('settings.space.export.lastLabel')}>
        <span className="font-serif text-[14px] italic text-ink-3">
          {t('settings.space.export.lastValue')}
        </span>
      </SettingRow>
    </section>
  );
};
