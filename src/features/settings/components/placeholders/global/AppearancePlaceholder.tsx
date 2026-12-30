import { useTranslation } from 'react-i18next';
import {
  PlaceholderAccentDots,
  PlaceholderChips,
  PlaceholderThemeCards,
  SettingRow,
} from '@dopamindlabs/writer-ui';
import { TabHeader } from '@/features/settings/components/TabHeader';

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
        <PlaceholderThemeCards
          activeLabel={t('settings.appearance.themeActive')}
          cards={[
            { theme: 'Linen', name: t('settings.appearance.themes.linen'), note: t('settings.appearance.themes.linenSub') },
            { theme: 'Studio', name: t('settings.appearance.themes.studio'), note: t('settings.appearance.themes.studioSub') },
            { theme: 'Midnight', name: t('settings.appearance.themes.midnight'), note: t('settings.appearance.themes.midnightSub') },
          ]}
        />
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
