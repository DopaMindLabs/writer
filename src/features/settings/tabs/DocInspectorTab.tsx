import { useTranslation } from 'react-i18next';
import { TabHeader } from '@/features/settings/components/TabHeader';
import { SettingRow } from '@dopamindlabs/writer-ui/SettingRow';
import { INSPECTOR_TOGGLE_ROWS } from '@/features/settings/components/docInspectorRows';
import { InspectorToggleSelector } from '@/features/settings/components/InspectorToggleSelector';
import { Chip } from '@dopamindlabs/writer-ui/Chip';
import { useGlobalInspectorConfig } from '@/features/document-inspector/hooks/useDocInspectorConfig';
import {
  setGlobalToggle,
  setStatusStageEnabled,
} from '@/features/document-inspector/utils/config';
import { DOC_STATUS_STAGES } from '@/features/document-inspector/utils/status';
import type { DocInspectorConfig } from '@/core/database/schema';

const StatusStagesRow = ({ global }: { global: DocInspectorConfig }) => {
  const { t } = useTranslation(['screens', 'chrome']);
  const label = t('settings.docInspector.statusStagesLabel');
  return (
    <SettingRow label={label} hint={t('settings.docInspector.statusStagesHint')}>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {DOC_STATUS_STAGES.map((stage) => {
          const on = global.statusStages?.[stage.id] ?? stage.enabledByDefault;
          return (
            <Chip
              key={stage.id}
              active={on}
              data-testid={`stage-${stage.id}`}
              onClick={() => {
                void setStatusStageEnabled(stage.id, !on);
              }}
            >
              {t(`inspector.status.${stage.id}`, { ns: 'chrome' })}
            </Chip>
          );
        })}
      </div>
    </SettingRow>
  );
};

export const DocInspectorTab = () => {
  const { t } = useTranslation('screens');
  const global = useGlobalInspectorConfig();
  return (
    <section data-testid="settings-doc-inspector">
      <TabHeader
        titleKey="settings.docInspector.title"
        subtitleKey="settings.docInspector.subtitle"
      />
      {INSPECTOR_TOGGLE_ROWS.map((row) => {
        const label = t(`settings.docInspector.${row.labelKey}`);
        return (
          <SettingRow
            key={row.key}
            label={label}
            hint={t(`settings.docInspector.${row.hintKey}`)}
          >
            <InspectorToggleSelector
              value={global[row.key] === 'off' ? 'off' : 'on'}
              includeInherit={false}
              ariaLabel={label}
              onChange={(next) => {
                void setGlobalToggle(row.key, next === 'on');
              }}
            />
          </SettingRow>
        );
      })}
      <StatusStagesRow global={global} />
    </section>
  );
};
