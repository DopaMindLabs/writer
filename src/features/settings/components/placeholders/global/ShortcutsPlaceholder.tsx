import { useTranslation } from 'react-i18next';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { Kbd } from '@dopamindlabs/writer-ui/Kbd';
import { TypographyLabel } from '@dopamindlabs/writer-ui/typography';

export const ShortcutsPlaceholder = () => {
  const { t } = useTranslation('screens');
  type Row = [string, string];
  const groups: [string, Row[]][] = [
    [
      t('settings.shortcuts.navHeader'),
      [
        [t('settings.shortcuts.items.openSettings'), 'mod+,'],
        [t('settings.shortcuts.items.quickSettings'), 'mod+k'],
        [t('settings.shortcuts.items.findInDoc'), 'mod+f'],
        [t('settings.shortcuts.items.toggleFocus'), 'mod+.'],
        [t('settings.shortcuts.items.toggleInspector'), 'mod+i'],
      ],
    ],
    [
      t('settings.shortcuts.formatHeader'),
      [
        [t('settings.shortcuts.items.bold'), 'mod+b'],
        [t('settings.shortcuts.items.italic'), 'mod+i'],
        [t('settings.shortcuts.items.underline'), 'mod+u'],
        [t('settings.shortcuts.items.heading1'), '# →'],
        [t('settings.shortcuts.items.heading2'), '## →'],
      ],
    ],
    [
      t('settings.shortcuts.modeHeader'),
      [
        [t('settings.shortcuts.items.write'), 'mod+1'],
        [t('settings.shortcuts.items.read'), 'mod+2'],
        [t('settings.shortcuts.items.split'), 'mod+3'],
      ],
    ],
  ];
  return (
    <section>
      <TabHeader
        titleKey="settings.shortcuts.title"
        subtitleKey="settings.shortcuts.subtitle"
      />
      {groups.map(([heading, rows], gi) => (
        <div key={gi} className="mb-8">
          <TypographyLabel asChild className="mb-2">
            <h3>{heading}</h3>
          </TypographyLabel>
          {rows.map(([label, kbd], i) => (
            <div
              key={i}
              className="flex items-center justify-between border-b border-rule/60 py-2.5"
            >
              <span className="text-[13px] text-ink-2">{label}</span>
              <Kbd keys={kbd} className="text-ink" />
            </div>
          ))}
        </div>
      ))}
    </section>
  );
};
