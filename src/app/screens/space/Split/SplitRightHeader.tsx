import type { ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Doc } from '@/core/database/schema';
import { Select } from '@dopamindlabs/writer-ui/Select';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { BRAIN_SPACE_PANE, CITATIONS_PANE, LIBRARY_PANE, MEDIA_PANE_PREFIX } from './splitPaneConfig';

export const SplitRightHeader = ({
  candidates,
  withParam,
  onPickRight,
}: {
  readonly candidates: readonly Doc[];
  readonly withParam: string | null;
  readonly onPickRight: (event: ChangeEvent<HTMLSelectElement>) => void;
}) => {
  const { t } = useTranslation('screens');
  const libraryLabel = t('split.libraryOption');
  const documents = candidates.map((doc) => ({ value: doc.id, label: doc.name }));
  const options = [
    ...(documents.length ? documents : [{ value: '', label: t('split.noOtherDocs') }]),
    { value: BRAIN_SPACE_PANE, label: t('split.brainSpaceOption') },
    { value: CITATIONS_PANE, label: t('split.citationsOption') },
    { value: LIBRARY_PANE, label: libraryLabel },
  ];
  // An open PDF has its own URL value but still belongs to the library.
  if (withParam?.startsWith(MEDIA_PANE_PREFIX)) {
    options.push({ value: withParam, label: libraryLabel });
  }

  return (
    <>
      <Eyebrow asChild>
        <span>{t('split.rightPrefix')}</span>
      </Eyebrow>
      <Select
        data-testid="split-right-pane-select"
        variant="bare"
        value={withParam ?? ''}
        onChange={onPickRight}
        aria-label={t('split.rightPaneAria')}
        className="flex-1 truncate font-sans text-[12px] focus-within:underline"
        options={options}
      />
    </>
  );
};
