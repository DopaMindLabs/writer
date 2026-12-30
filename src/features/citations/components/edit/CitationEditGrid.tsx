import { Label } from '@dopamindlabs/writer-ui/Label';
import { useTranslation } from 'react-i18next';
import { CitationTypeSelect } from '@/features/citations/components/CitationTypeSelect';
import type { CitationEditFieldsProps } from './citationEdit.types';
import { editLabelClass } from '@dopamindlabs/writer-ui/editFieldStyles';
import { EditTextField } from '@dopamindlabs/writer-ui/EditTextField';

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
        onChange={(value) => { setDraft((current) => ({ ...current, key: value })); }}
        testId={`${editTestId}-tag`}
        mono
        autoFocus
      />
      <EditTextField
        label={t('citations.edit.authorsLabel')}
        value={draft.authors}
        onChange={(value) => { setDraft((current) => ({ ...current, authors: value })); }}
        testId={`${editTestId}-authors`}
      />
      <EditTextField
        label={t('citations.edit.yearLabel')}
        value={draft.year}
        onChange={(value) => { setDraft((current) => ({ ...current, year: value })); }}
        testId={`${editTestId}-year`}
        mono
        numeric
      />
      <Label tone="ink3" weight="regular" className={editLabelClass}>
        {t('citations.edit.typeLabel')}
        <CitationTypeSelect
          value={draft.type}
          onChange={(type) => { setDraft((current) => ({ ...current, type })); }}
          label={t('citations.edit.typeLabel')}
          testId={`${editTestId}-type`}
        />
      </Label>
    </div>
  );
};
