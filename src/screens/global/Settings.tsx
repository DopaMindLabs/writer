import { useEffect, useState } from 'react';
import type { ReactElement } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePeerCatchUp } from '@/lib/writerSyncIntegration/peerCatchUpContext';
import { useDefaultSyncCapability } from '@/lib/writerSyncIntegration/syncCoordinatorContext';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useUI } from '@/store/ui';
import { useIsPhone } from '@/hooks/useIsPhone';
import { routes } from '@/lib/routes';
import { NavShell } from '@/components/chrome/NavShell';
import type { NavTabGroup } from '@/components/chrome/NavTabs';
import { SettingsSectionStack } from '@/components/settings/SettingsSectionStack';
import { SettingRow } from '@/components/settings/SettingRow';
import { Chip } from '@/components/ui/Chip';
import { ComingSoon } from '@/components/settings/ComingSoon';
import { ComingSoonRow } from '@/components/settings/ComingSoonRow';
import { TabHeader } from '@/components/settings/TabHeader';
import { SyncTab } from '@/components/settings/SyncTab';
import { DeviceSyncTab } from '@/components/settings/tabs/DeviceSyncTab';
import { AccessibilityTab } from '@/components/settings/tabs/AccessibilityTab';
import { DocInspectorTab } from '@/components/settings/tabs/DocInspectorTab';
import { ExportImportTab } from '@/components/settings/tabs/ExportImportTab';
import { LanguageTab } from '@/components/settings/tabs/LanguageTab';
import { TypographyTab } from '@/components/settings/tabs/TypographyTab';
import { ProfileTab } from '@/components/settings/tabs/ProfileTab';
import { CloudSyncTab } from '@/components/settings/tabs/CloudSyncTab';
import { AboutTab } from '@/components/settings/tabs/AboutTab';
import {
  GeneralPlaceholder,
  AppearancePlaceholder,
  ShortcutsPlaceholder,
  PalettesPlaceholder,
  CitationsPlaceholder,
  AnnotationPlaceholder,
  DataPlaceholder,
  BackupsPlaceholder,
} from '@/components/settings/placeholders/GlobalSettingsPlaceholders';

const TAB_IDS = [
  'general',
  'language',
  'appearance',
  'typography',
  'editor',
  'docInspector',
  'accessibility',
  'shortcuts',
  'palettes',
  'citations',
  'annotation',
  'backups',
  'sync',
  'deviceSync',
  'cloudSync',
  'export',
  'data',
  'profile',
  'about',
] as const;
type TabId = (typeof TAB_IDS)[number];
type PlaceholderTabId = Exclude<
  TabId,
  | 'editor'
  | 'docInspector'
  | 'sync'
  | 'deviceSync'
  | 'accessibility'
  | 'language'
  | 'export'
  | 'typography'
  | 'cloudSync'
  | 'profile'
  | 'about'
>;

const isTabId = (value: string | null): value is TabId =>
  value !== null && (TAB_IDS as readonly string[]).includes(value);

const PLACEHOLDERS: Record<PlaceholderTabId, () => ReactElement> = {
  general: GeneralPlaceholder,
  appearance: AppearancePlaceholder,
  shortcuts: ShortcutsPlaceholder,
  palettes: PalettesPlaceholder,
  citations: CitationsPlaceholder,
  annotation: AnnotationPlaceholder,
  data: DataPlaceholder,
  backups: BackupsPlaceholder,
};

const GROUPED_TABS: { label: string; ids: readonly TabId[] }[] = [
  {
    label: 'preferences',
    ids: [
      'general',
      'language',
      'appearance',
      'typography',
      'editor',
      'docInspector',
      'accessibility',
      'shortcuts',
    ],
  },
  { label: 'writing', ids: ['palettes', 'citations', 'annotation'] },
  { label: 'data', ids: ['backups', 'sync', 'deviceSync', 'cloudSync', 'export', 'data'] },
  { label: 'profile', ids: ['profile', 'about'] },
];

const useAvailableTab = () => {
  const peerCatchUp = usePeerCatchUp();
  const cloud = useDefaultSyncCapability('durableSync');
  return (id: TabId): boolean => {
    if (id === 'deviceSync') return Boolean(peerCatchUp);
    if (id === 'cloudSync') return Boolean(cloud);
    return true;
  };
};

const buildGroups = (t: TFunction, available: (id: TabId) => boolean): NavTabGroup[] =>
  GROUPED_TABS.map((group) => ({
    label: t(`settings.groups.${group.label}`),
    tabs: group.ids.filter(available).map((id) => ({ id, label: t(`settings.tabs.${id}`) })),
  }));

const renderSection = (id: TabId): ReactElement => {
  if (id === 'editor') return <EditorTab />;
  if (id === 'docInspector') return <DocInspectorTab />;
  if (id === 'accessibility') return <AccessibilityTab />;
  if (id === 'sync') return <SyncTab />;
  if (id === 'deviceSync') return <DeviceSyncTab />;
  if (id === 'language') return <LanguageTab />;
  if (id === 'export') return <ExportImportTab />;
  if (id === 'typography') return <TypographyTab />;
  if (id === 'cloudSync') return <CloudSyncTab />;
  if (id === 'profile') return <ProfileTab />;
  if (id === 'about') return <AboutTab />;
  return <PlaceholderTab id={id} />;
};

export const SettingsScreen = () => {
  const { t } = useTranslation(['screens', 'chrome', 'common']);
  const [params, setParams] = useSearchParams();
  const available = useAvailableTab();
  const rawTab = params.get('tab');
  const activeTab: TabId = isTabId(rawTab) && available(rawTab) ? rawTab : 'editor';
  const [visibleId, setVisibleId] = useState<string>(activeTab);
  const isPhone = useIsPhone();
  const [scrollNonce, setScrollNonce] = useState(0);

  const groups = buildGroups(t, available);
  const activeGroup =
    groups.find((g) => g.tabs.some((tab) => tab.id === activeTab)) ?? groups[0];
  // A phone opens one section at a time; wider screens stack the whole group.
  const sectionIds = isPhone ? [activeTab] : activeGroup.tabs.map((tab) => tab.id);
  const sections = sectionIds.map((id) => ({
    id,
    node: renderSection(id as TabId),
  }));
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
      variant="global"
      groups={groups}
      active={active}
      onSelect={selectTab}
      phone={{ view: rawTab === null ? 'list' : 'page', title: t('settings.phoneTitle'), rootPath: routes.settings() }}
    >
      <SettingsSectionStack
        sections={sections}
        scrollTarget={activeTab}
        scrollNonce={scrollNonce}
        onVisibleChange={setVisibleId}
      />
    </NavShell>
  );
};

const EditorTab = () => {
  const { t } = useTranslation('screens');
  const floatingToolbarEnabled = useUI((s) => s.floatingToolbarEnabled);
  const setFloatingToolbarEnabled = useUI((s) => s.setFloatingToolbarEnabled);

  return (
    <section>
      <TabHeader
        titleKey="settings.editor.title"
        subtitleKey="settings.editor.subtitle"
      />

      <SettingRow
        data-testid="setting-floating-toolbar"
        label={t('settings.editor.floatingToolbarLabel')}
        hint={t('settings.editor.floatingToolbarHint')}
      >
        <div className="flex gap-2">
          <Chip
            active={!floatingToolbarEnabled}
            onClick={() => { setFloatingToolbarEnabled(false); }}
          >
            {t('settings.editor.floatingToolbarOff')}
          </Chip>
          <Chip
            active={floatingToolbarEnabled}
            onClick={() => { setFloatingToolbarEnabled(true); }}
          >
            {t('settings.editor.floatingToolbarOn')}
          </Chip>
        </div>
      </SettingRow>

      <ComingSoonRow
        label={t('settings.editor.rightClickLabel')}
        hint={t('settings.editor.rightClickHint')}
        tooltip={t('settings.editor.rightClickTooltip')}
      />
      <ComingSoonRow
        label={t('settings.editor.inlineTogglesLabel')}
        hint={t('settings.editor.inlineTogglesHint')}
        tooltip={t('settings.editor.inlineTogglesTooltip')}
      />
      <ComingSoonRow
        label={t('settings.editor.listDepthLabel')}
        hint={t('settings.editor.listDepthHint')}
        tooltip={t('settings.editor.listDepthTooltip')}
      />
      <ComingSoonRow
        label={t('settings.editor.templateDefaultsLabel')}
        hint={t('settings.editor.templateDefaultsHint')}
        tooltip={t('settings.editor.templateDefaultsTooltip')}
      />
    </section>
  );
};

const PlaceholderTab = ({ id }: { id: PlaceholderTabId }) => {
  const Body = PLACEHOLDERS[id];
  return (
    <ComingSoon overlay>
      <Body />
    </ComingSoon>
  );
};
