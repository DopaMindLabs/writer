import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderChips } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const BackupsPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.backups.title"
        subtitleKey="settings.backups.subtitle"
      />
      <SettingRow label={t('settings.backups.intervalLabel')}>
        <PlaceholderChips
          options={[
            t('settings.backups.intervalOptions.5min'),
            t('settings.backups.intervalOptions.10min'),
            t('settings.backups.intervalOptions.30min'),
            t('settings.backups.intervalOptions.off'),
          ]}
          active={1}
        />
      </SettingRow>
      <SettingRow
        label={t('settings.backups.keepLabel')}
        hint={t('settings.backups.keepHint')}
      >
        <PlaceholderChips
          options={[
            t('settings.backups.keepOptions.last50'),
            t('settings.backups.keepOptions.days7'),
            t('settings.backups.keepOptions.days30'),
          ]}
          active={1}
        />
      </SettingRow>
      <SettingRow label={t('settings.backups.latestLabel')}>
        <span className="font-serif text-[14px] text-ink">
          {t('settings.backups.latestValue')}
        </span>
      </SettingRow>
    </section>
  );
};
