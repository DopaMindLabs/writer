import { useTranslation } from 'react-i18next';
import type { Doc } from '@/core/database/schema';
import { DateField } from '@dopamindlabs/writer-ui/DateField';
import { writeMeta } from './writeMeta';
import { MetaRow } from '@dopamindlabs/writer-ui/MetaRow';
import { ControlRow } from '@dopamindlabs/writer-ui/ControlRow';

export const DueDateControl = ({ doc, readOnly }: { doc: Doc; readOnly: boolean }) => {
  const { t } = useTranslation('chrome');
  const due = doc.meta.dueDate;
  const overdue = due !== undefined && due < Date.now();
  const label = t('inspector.info.dueDate');
  if (readOnly) {
    return (
      <MetaRow
        testId="inspector-row-dueDate"
        label={label}
        warning={overdue}
        value={
          due !== undefined
            ? new Date(due).toLocaleDateString()
            : t('inspector.info.noDueDate')
        }
      />
    );
  }
  return (
    <ControlRow testId="inspector-row-dueDate" label={label}>
      <DateField
        data-testid="inspector-due-date"
        aria-label={label}
        value={due}
        error={overdue}
        onChange={(v) => {
          writeMeta(doc, { dueDate: v });
        }}
      />
    </ControlRow>
  );
};
