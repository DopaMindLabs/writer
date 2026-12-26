import { useTranslation } from 'react-i18next';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const TemplatesPlaceholder = () => {
  const { t } = useTranslation('screens');
  const items: [string, string][] = [
    [t('settings.templates.items.fiction'), t('settings.templates.items.fictionSub')],
    [t('settings.templates.items.research'), t('settings.templates.items.researchSub')],
    [t('settings.templates.items.journal'), t('settings.templates.items.journalSub')],
    [t('settings.templates.items.essay'), t('settings.templates.items.essaySub')],
  ];
  return (
    <section>
      <TabHeader
        titleKey="settings.templates.title"
        subtitleKey="settings.templates.subtitle"
      />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {items.map(([name, sub]) => (
          <div key={name} className="border border-rule p-4">
            <div className="font-serif text-[16px] tracking-tight text-ink">
              {name}
            </div>
            <Eyebrow className="mt-1">{sub}</Eyebrow>
          </div>
        ))}
      </div>
    </section>
  );
};
