import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { assertNever } from '@/shared/utils/invariant';
import { useSpace } from '@/features/spaces';
import type { Space } from '@/core/database/schema';
import { NavShell } from '@/app/layouts/NavShell';
import type { NavTabGroup } from '@dopamindlabs/writer-ui/NavTabs';
import { SettingsSectionStack } from '@/features/settings';
import { SpaceDocInspectorTab, SpaceSyncTab } from '@/features/settings/space';
import { GeneralTab } from './SpaceSettings/GeneralTab';
import { TemplateTab } from './SpaceSettings/TemplateTab';
import { PaletteTab } from './SpaceSettings/PaletteTab';
import { SharingTab } from './SpaceSettings/SharingTab';
import { MembersTab } from './SpaceSettings/MembersTab';
import { BackupsTab } from './SpaceSettings/BackupsTab';
import { ExportTab } from './SpaceSettings/ExportTab';
import { DangerTab } from './SpaceSettings/DangerTab';

const TAB_IDS = [
  'general',
  'docInspector',
  'template',
  'palette',
  'sharing',
  'members',
  'backups',
  'sync',
  'export',
  'danger',
] as const;

type SpaceSettingsTabId = (typeof TAB_IDS)[number];

const isTabId = (value: string | null): value is SpaceSettingsTabId =>
  value !== null && (TAB_IDS as readonly string[]).includes(value);

const GROUPED_TABS: { label: string; ids: readonly SpaceSettingsTabId[] }[] = [
  { label: 'thisSpace', ids: ['general', 'docInspector', 'template', 'palette'] },
  { label: 'sharingMembers', ids: ['sharing', 'members'] },
  { label: 'data', ids: ['backups', 'sync', 'export'] },
  { label: 'dangerZone', ids: ['danger'] },
];

const buildGroups = (t: TFunction): NavTabGroup[] =>
  GROUPED_TABS.map((group) => ({
    label: t(`settings.space.groups.${group.label}`),
    tabs: group.ids.map((id) => ({
      id,
      label: t(`settings.space.tabs.${id}`),
    })),
  }));

const renderSection = (id: SpaceSettingsTabId, space: Space): ReactElement => {
  switch (id) {
    case 'general':
      return <GeneralTab space={space} />;
    case 'docInspector':
      return <SpaceDocInspectorTab space={space} />;
    case 'template':
      return <TemplateTab />;
    case 'palette':
      return <PaletteTab />;
    case 'sharing':
      return <SharingTab />;
    case 'members':
      return <MembersTab />;
    case 'backups':
      return <BackupsTab space={space} />;
    case 'sync':
      return <SpaceSyncTab space={space} />;
    case 'export':
      return <ExportTab />;
    case 'danger':
      return <DangerTab space={space} />;
    default:
      return assertNever(id);
  }
};

export const SpaceSettingsScreen = () => {
  const { t } = useTranslation(['screens', 'chrome', 'common']);
  const { spaceId } = useParams<{ spaceId: string }>();
  const space = useSpace(spaceId);
  const [params, setParams] = useSearchParams();
  const rawTab = params.get('tab');
  const activeTab: SpaceSettingsTabId = isTabId(rawTab) ? rawTab : 'general';
  const [visibleId, setVisibleId] = useState<string>(activeTab);
  const [scrollNonce, setScrollNonce] = useState(0);

  const groups = buildGroups(t);
  const activeGroup =
    groups.find((g) => g.tabs.some((tab) => tab.id === activeTab)) ?? groups[0];
  const sectionIds = activeGroup.tabs.map((tab) => tab.id);
  const active = sectionIds.includes(visibleId) ? visibleId : activeTab;

  useEffect(() => {
    setVisibleId(activeTab);
  }, [activeTab]);

  const selectTab = (id: string) => {
    const next = new URLSearchParams(params);
    next.set('tab', id);
    setParams(next, { replace: false });
    setVisibleId(id);
    setScrollNonce((n) => n + 1);
  };

  return (
    <NavShell
      variant="space"
      space={space ?? null}
      activeSpaceId={spaceId ?? null}
      groups={groups}
      active={active}
      onSelect={selectTab}
    >
      {space ? (
        <SettingsSectionStack
          sections={sectionIds.map((id) => ({
            id,
            node: renderSection(id as SpaceSettingsTabId, space),
          }))}
          scrollTarget={activeTab}
          scrollNonce={scrollNonce}
          onVisibleChange={setVisibleId}
        />
      ) : (
        <p
          data-testid="space-settings-loading"
          className="font-serif text-[14px] italic text-ink-3"
        >
          {t('settings.space.loading')}
        </p>
      )}
    </NavShell>
  );
};
