import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import {
  PlaceholderAccentDots,
  PlaceholderChips,
  PlaceholderThemeCards,
} from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const AppearancePlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.appearance.title"
        subtitleKey="settings.appearance.subtitle"
      />
      <div className="border-b border-rule/60 py-[18px]">
        <div className="mb-1 text-[13px] font-medium text-ink">
          {t('settings.appearance.themeLabel')}
        </div>
        <div className="mb-3 font-serif text-[12px] italic text-ink-3">
          {t('settings.appearance.themeHint')}
        </div>
        <PlaceholderThemeCards />
      </div>
      <SettingRow
        label={t('settings.appearance.accentLabel')}
        hint={t('settings.appearance.accentHint')}
      >
        <PlaceholderAccentDots />
      </SettingRow>
      <SettingRow label={t('settings.appearance.densityLabel')}>
        <PlaceholderChips
          options={[
            t('settings.appearance.densityOptions.cozy'),
            t('settings.appearance.densityOptions.default'),
            t('settings.appearance.densityOptions.compact'),
          ]}
          active={1}
        />
      </SettingRow>
    </section>
  );
};
