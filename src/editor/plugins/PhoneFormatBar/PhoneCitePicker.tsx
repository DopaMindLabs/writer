import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { SearchField } from '@/components/ui/SearchField';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import { usePagedCitations } from '@/hooks/useCitations';
import { formatInTextCitation } from '@/lib/citations/inText';

const MAX_RESULTS = 30;

interface PhoneCitePickerProps {
  spaceId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (text: string) => void;
  /** Runs once the sheet has gone, to hand focus back to the text. */
  onClosed: () => void;
}

export const PhoneCitePicker = ({
  spaceId,
  open,
  onOpenChange,
  onPick,
  onClosed,
}: PhoneCitePickerProps) => {
  const { t } = useTranslation('chrome');
  const [query, setQuery] = useState('');
  const { rows, totalInSpace } = usePagedCitations(spaceId, {
    page: 0,
    pageSize: MAX_RESULTS,
    query,
  });

  useEffect(() => { if (open) setQuery(''); }, [open]);

  return (
    <BottomSheet
      open={open}
      onOpenChange={onOpenChange}
      onClosed={onClosed}
      title={t('citePicker.title')}
      data-testid="phone-cite-picker"
    >
      <div className="sticky top-0 bg-paper px-5 pb-3">
        <SearchField
          value={query}
          onChange={(e) => { setQuery(e.target.value); }}
          aria-label={t('citePicker.search')}
          placeholder={t('citePicker.search')}
        />
      </div>
      {rows.length === 0 && (
        <p className="px-5 pb-6 text-[16px] text-ink-3">
          {t(totalInSpace === 0 ? 'citePicker.none' : 'citePicker.noMatch')}
        </p>
      )}
      <ul>
        {rows.map((citation) => (
          <li key={citation.id}>
            <button
              type="button"
              data-testid={`cite-pick-${citation.id}`}
              onClick={() => {
                onPick(formatInTextCitation(citation));
                onOpenChange(false);
              }}
              className={sheetRow}
            >
              <span className="flex min-w-0 flex-col py-2">
                <span className="truncate font-serif text-[16px]">{citation.title}</span>
                <span className="truncate text-[14px] text-ink-3">
                  {citation.authors}, {citation.year}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </BottomSheet>
  );
};
