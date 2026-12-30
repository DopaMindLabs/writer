import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const SpaceTemplatePlaceholder = () => {
  const { t } = useTranslation('screens');
  return (
    <section>
      <TabHeader
        titleKey="settings.space.template.title"
        subtitleKey="settings.space.template.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />
      <SettingRow label={t('settings.space.template.currentLabel')}>
        <div>
          <div className="font-serif text-[15px] text-ink">
            {t('settings.space.template.currentValue')}
          </div>
          <Eyebrow className="mt-0.5">
            {t('settings.space.template.currentSub')}
          </Eyebrow>
        </div>
      </SettingRow>
      <SettingRow
        label={t('settings.space.template.changeLabel')}
        hint={t('settings.space.template.changeHint')}
      >
        <span className="inline-block border border-ink px-3 py-1.5 text-[12px] font-medium text-ink">
          {t('settings.space.template.changeButton')}
        </span>
      </SettingRow>
    </section>
  );
};
