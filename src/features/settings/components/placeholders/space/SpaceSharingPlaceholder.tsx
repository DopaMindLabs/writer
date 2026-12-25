import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderChips, PlaceholderInput } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';

export const SpaceSharingPlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.space.sharing.title"
        subtitleKey="settings.space.sharing.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />
      <SettingRow label={t('settings.space.sharing.visibilityLabel')}>
        <PlaceholderChips
          options={[
            t('settings.space.sharing.visibilityOptions.private'),
            t('settings.space.sharing.visibilityOptions.link'),
            t('settings.space.sharing.visibilityOptions.members'),
          ]}
          active={0}
        />
      </SettingRow>
      <SettingRow
        label={t('settings.space.sharing.linkLabel')}
        hint={t('settings.space.sharing.linkHint')}
      >
        <div className="flex items-center gap-2">
          <PlaceholderInput
            value={t('settings.space.sharing.linkPlaceholder')}
            width={320}
          />
          <span className="font-sans text-[12px] text-ink-3">
            {t('settings.space.sharing.copy')}
          </span>
        </div>
      </SettingRow>
    </section>
  );
};
