import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGlobalInspectorConfig,
} from '@/features/document-inspector/hooks/useGlobalInspectorConfig';
import type { Doc } from '@/core/database/schema';
import { enabledStages } from '@/features/document-inspector/utils/config';
import { resolveStatus } from '@/features/document-inspector/utils/status';
import { Select } from '@dopamindlabs/writer-ui/Select';
import { writeMeta } from './writeMeta';
import { MetaRow } from '@dopamindlabs/writer-ui/MetaRow';
import { ControlRow } from '@dopamindlabs/writer-ui/ControlRow';

export const StatusControl = ({ doc, readOnly }: { doc: Doc; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const global = useGlobalInspectorConfig();
  const status = resolveStatus(doc.meta.status);
  const label = t('inspector.info.status');
  const stages = useMemo(() => enabledStages(global), [global]);
  if (readOnly) {
    return (
      <MetaRow
        testId="inspector-row-status"
        label={label}
        value={t(`inspector.status.${status}`)}
      />
    );
  }
  const ids = stages.includes(status) ? stages : [status, ...stages];
  return (
    <ControlRow testId="inspector-row-status" label={label}>
      <Select
        data-testid="inspector-status"
        aria-label={label}
        value={status}
        onChange={(e) => {
          writeMeta(doc, { status: e.target.value });
        }}
        options={ids.map((id) => ({
          value: id,
          label: t(`inspector.status.${id}`),
        }))}
      />
    </ControlRow>
  );
};
