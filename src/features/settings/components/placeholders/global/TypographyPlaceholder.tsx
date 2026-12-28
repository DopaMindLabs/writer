import { useTranslation } from 'react-i18next';
import { PlaceholderChips, PlaceholderSlider, SettingRow } from '@dopamindlabs/writer-ui';
import { TabHeader } from '@/features/settings/components/TabHeader';

export const TypographyPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.typography.title"
        subtitleKey="settings.typography.subtitle"
      />
      <SettingRow label={t('settings.typography.proseFontLabel')}>
        <PlaceholderChips
          options={['Source Serif 4', 'EB Garamond', 'Lora', 'Iowan']}
          active={0}
        />
      </SettingRow>
      <SettingRow label={t('settings.typography.uiFontLabel')}>
        <PlaceholderChips
          options={['Geist', 'Inter', 'IBM Plex', 'System']}
          active={0}
        />
      </SettingRow>
      <SettingRow
        label={t('settings.typography.proseSizeLabel')}
        hint={t('settings.typography.proseSizeHint')}
      >
        <PlaceholderSlider
          percentage={60}
          startLabel={t('settings.typography.sizeSmall')}
          endLabel={t('settings.typography.sizeLarge')}
          valueLabel="17 px"
        />
      </SettingRow>
      <SettingRow label={t('settings.typography.lineHeightLabel')}>
        <PlaceholderChips options={['1.4', '1.55', '1.65', '1.8']} active={2} />
      </SettingRow>
      <SettingRow
        label={t('settings.typography.measureLabel')}
        hint={t('settings.typography.measureHint')}
      >
        <span className="font-serif text-[14px] text-ink">
          {t('settings.typography.measureValue')}
        </span>
      </SettingRow>
    </section>
  );
};
