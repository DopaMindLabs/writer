import { cn } from '@dopamindlabs/writer-ui/cn';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { useTranslation } from 'react-i18next';
import type { CitationEditFieldsProps } from './citationEdit.types';
import { CitationEditGrid } from './CitationEditGrid';
import { EDIT_LABEL_CLS, EDIT_INPUT_CLS } from './editStyles';

export const CitationEditFields = ({
  draft,
  setDraft,
  editTestId,
}: CitationEditFieldsProps) => {
  const { t } = useTranslation('screens');
  return (
    <>
      <CitationEditGrid
        draft={draft}
        setDraft={setDraft}
        editTestId={editTestId}
      />
      <Label tone="ink3" weight="regular" className={cn(EDIT_LABEL_CLS, 'mt-3')}>
        {t('citations.edit.titleLabel')}
        <input
          type="text"
          value={draft.title}
          onChange={(e) => { setDraft((d) => ({ ...d, title: e.target.value })); }}
          className={EDIT_INPUT_CLS}
          aria-label={t('citations.edit.titleLabel')}
          data-testid={`${editTestId}-title`}
        />
      </Label>
    </>
  );
};
