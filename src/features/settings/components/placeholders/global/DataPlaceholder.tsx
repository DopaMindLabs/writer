import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';

export const DataPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.data.title"
        subtitleKey="settings.data.subtitle"
      />
      <SettingRow label={t('settings.data.storageLabel')}>
        <span className="font-serif text-[14px] text-ink">
          {t('settings.data.storageValue')}
        </span>
      </SettingRow>
      <SettingRow label={t('settings.data.engineLabel')}>
        <span className="font-serif text-[14px] text-ink">
          {t('settings.data.engineValue')}
        </span>
      </SettingRow>
      <SettingRow
        label={t('settings.data.wipeLabel')}
        hint={t('settings.data.wipeHint')}
      >
        <span className="inline-block border border-ink px-3 py-1.5 text-[12px] font-medium text-ink">
          {t('settings.data.wipeButton')}
        </span>
      </SettingRow>
    </section>
  );
};
