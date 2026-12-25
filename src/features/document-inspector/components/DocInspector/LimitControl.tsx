import { useTranslation } from 'react-i18next';
import type { Doc } from '@/core/database/schema';
import { TextField } from '@dopamindlabs/writer-ui/TextField';
import { writeMeta } from './writeMeta';
import { MetaRow } from '@dopamindlabs/writer-ui/MetaRow';
import { ControlRow } from '@dopamindlabs/writer-ui/ControlRow';

const parseLimit = (raw: string): number | undefined => {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) && value > 0 ? value : undefined;
};

export const LimitControl = ({
  doc,
  field,
  label,
  readOnly,
}: {
  doc: Doc;
  field: 'wordLimit' | 'charLimit';
  label: string;
  readOnly: boolean;
}) => {
  const { t } = useTranslation('chrome');
  const value = doc.meta[field];
  if (readOnly) {
    return (
      <MetaRow
        testId={`inspector-row-${field}`}
        label={label}
        value={value ? value.toLocaleString() : t('inspector.info.noLimit')}
      />
    );
  }
  return (
    <ControlRow testId={`inspector-row-${field}`} label={label}>
      <TextField
        data-testid={`inspector-${field}`}
        aria-label={label}
        type="number"
        min={0}
        value={value ?? ''}
        onChange={(e) => {
          const parsed = parseLimit(e.target.value);
          writeMeta(
            doc,
            field === 'wordLimit' ? { wordLimit: parsed } : { charLimit: parsed },
          );
        }}
        className="w-24"
      />
    </ControlRow>
  );
};
