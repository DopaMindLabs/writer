import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { renameSpace, retagSpace } from '@/features/spaces';
import type { Space } from '@/core/database/schema';
import { TabHeader } from '@/features/settings';
import { TextSetting } from '@dopamindlabs/writer-ui/TextSetting';

export const GeneralTab = ({ space }: { space: Space }) => {
  const { t } = useTranslation('screens');
  const [name, setName] = useState(space.name);
  const [tag, setTag] = useState(space.tag);

  const commitName = async () => {
    if (!name.trim()) {
      setName(space.name);
      return;
    }
    if (name.trim() === space.name) return;
    await renameSpace(space.id, name);
  };

  const commitTag = async () => {
    if (!tag.trim()) {
      setTag(space.tag);
      return;
    }
    if (tag.trim() === space.tag) return;
    await retagSpace(space.id, tag);
  };

  return (
    <section data-testid="space-settings-tab-general">
      <TabHeader
        titleKey="settings.space.general.title"
        subtitleKey="settings.space.general.subtitle"
        breadcrumbKey="settings.space.breadcrumb"
      />

      <TextSetting
        label={t('settings.space.general.nameLabel')}
        hint={t('settings.space.general.nameHint')}
        ariaLabel={t('settings.space.general.nameLabel')}
        testId="space-settings-name-input"
        value={name}
        onChange={setName}
        onCommit={() => void commitName()}
        onReset={() => {
          setName(space.name);
        }}
        inputClassName="max-w-[320px]"
      />

      <TextSetting
        label={t('settings.space.general.tagLabel')}
        hint={t('settings.space.general.tagHint')}
        ariaLabel={t('settings.space.general.tagLabel')}
        testId="space-settings-tag-input"
        value={tag}
        onChange={setTag}
        onCommit={() => void commitTag()}
        onReset={() => {
          setTag(space.tag);
        }}
        inputClassName="max-w-[120px] font-sans text-[12px]"
      />
    </section>
  );
};
