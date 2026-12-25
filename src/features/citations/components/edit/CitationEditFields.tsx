import { EditTextField } from '@dopamindlabs/writer-ui/EditTextField';
import { useTranslation } from 'react-i18next';
import type { CitationEditFieldsProps } from './citationEdit.types';
import { CitationEditGrid } from './CitationEditGrid';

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
      <EditTextField
        className="mt-3"
        label={t('citations.edit.titleLabel')}
        value={draft.title}
        onChange={(title) => { setDraft((current) => ({ ...current, title })); }}
        testId={`${editTestId}-title`}
      />
    </>
  );
};
