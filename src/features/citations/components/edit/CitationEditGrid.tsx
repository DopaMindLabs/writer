import { Label } from '@dopamindlabs/writer-ui/Label';
import { useTranslation } from 'react-i18next';
import type { Citation } from '@/core/database/schema';
import { TYPE_LABELS, TYPE_OPTIONS } from '@/features/citations/components/citationTypes';
import type { CitationEditFieldsProps } from './citationEdit.types';
import { EDIT_LABEL_CLS, EDIT_INPUT_CLS } from './editStyles';
import { EditTextField } from './EditTextField';

export const CitationEditGrid = ({
  draft,
  setDraft,
  editTestId,
}: CitationEditFieldsProps) => {
  const { t } = useTranslation('screens');
  return (
    <div className="grid gap-3 md:grid-cols-[7rem_1fr_5rem_7rem]">
      <EditTextField
        label={t('citations.edit.tagLabel')}
        value={draft.key}
        onChange={(v) => { setDraft((d) => ({ ...d, key: v })); }}
        testId={`${editTestId}-tag`}
        mono
        autoFocus
      />
      <EditTextField
        label={t('citations.edit.authorsLabel')}
        value={draft.authors}
        onChange={(v) => { setDraft((d) => ({ ...d, authors: v })); }}
        testId={`${editTestId}-authors`}
      />
      <EditTextField
        label={t('citations.edit.yearLabel')}
        value={draft.year}
        onChange={(v) => { setDraft((d) => ({ ...d, year: v })); }}
        testId={`${editTestId}-year`}
        mono
        numeric
      />
      <Label tone="ink3" weight="regular" className={EDIT_LABEL_CLS}>
        {t('citations.edit.typeLabel')}
        <select
          value={draft.type}
          onChange={(e) =>
            { setDraft((d) => ({
              ...d,
              type: e.target.value as Citation['type'],
            })); }
          }
          className={EDIT_INPUT_CLS}
          aria-label={t('citations.edit.typeLabel')}
          data-testid={`${editTestId}-type`}
        >
          {TYPE_OPTIONS.map((tOpt) => (
            <option key={tOpt} value={tOpt}>
              {TYPE_LABELS[tOpt]}
            </option>
          ))}
        </select>
      </Label>
    </div>
  );
};
