import { useTranslation } from 'react-i18next';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { PlaceholderInput } from '@dopamindlabs/writer-ui/PlaceholderPrimitives';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

export const SpaceMembersPlaceholder = () => {
  const { t } = useTranslation('screens');
  const members: [string, string, string][] = [
    [t('settings.space.members.you'), 'you@example.com', t('settings.space.members.roles.owner')],
    ['Mira K.', 'mira@example.com', t('settings.space.members.roles.editor')],
    ['Sam J.', 'sam@example.com', t('settings.space.members.roles.viewer')],
  ];
  return (
    <section>
      <TabHeader
        titleKey="settings.space.members.title"
        subtitleKey="settings.space.members.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />
      <SettingRow
        label={t('settings.space.members.inviteLabel')}
        hint={t('settings.space.members.inviteHint')}
      >
        <div className="flex items-center gap-2">
          <PlaceholderInput
            value={t('settings.space.members.invitePlaceholder')}
            width={260}
          />
          <span className="inline-block border border-ink px-3 py-1.5 text-[12px] font-medium text-ink">
            {t('settings.space.members.inviteButton')}
          </span>
        </div>
      </SettingRow>
      <div className="border-b border-rule/60 py-[18px]">
        <div className="mb-2 text-[13px] font-medium text-ink">
          {t('settings.space.members.membersLabel')}
        </div>
        <div className="flex flex-col gap-1">
          {members.map(([name, email, role], i) => (
            <div
              key={i}
              className="flex items-center gap-3 border-b border-rule/40 py-2"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-paper-2 font-sans text-[12px] text-ink-2">
                {name.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-serif text-[13px] text-ink">{name}</div>
                <div className="font-sans text-[12px] text-ink-3">{email}</div>
              </div>
              <Eyebrow asChild>
                <span>{role}</span>
              </Eyebrow>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
