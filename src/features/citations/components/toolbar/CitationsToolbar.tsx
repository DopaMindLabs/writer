import { Button } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';
import type { RefObject, ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';

interface CitationsToolbarProps {
  xPad: string;
  query: string;
  adding: boolean;
  onQueryChange: (v: string) => void;
  onToggleAdding: () => void;
  onUploadClick: () => void;
  fileInputRef: RefObject<HTMLInputElement | null>;
  onFile: (e: ChangeEvent<HTMLInputElement>) => void;
}

export const CitationsToolbar = ({
  xPad,
  query,
  adding,
  onQueryChange,
  onToggleAdding,
  onUploadClick,
  fileInputRef,
  onFile,
}: CitationsToolbarProps) => {
  const { t } = useTranslation('screens');
  return (
    <div
      data-tour="tour-citations-add"
      className={cn(
        'flex flex-col gap-2 border-b border-rule py-3 md:flex-row md:items-center md:justify-between md:gap-4',
        xPad,
      )}
    >
      <div className="w-full md:w-[360px] md:max-w-[40%]">
        <SearchField
          value={query}
          onChange={(e) => { onQueryChange(e.target.value); }}
          onClear={() => { onQueryChange(''); }}
          placeholder={t('citations.searchPlaceholder')}
          className="text-[12px]"
          data-testid="citations-search"
        />
      </div>
      <div className="flex items-center gap-5 text-[11px]">
        <Button
          kind="ghost"
          size="sm"
          onClick={onUploadClick}
          data-testid="citations-upload"
        >
          {t('citations.upload')}
        </Button>
        <button
          type="button"
          onClick={onToggleAdding}
          className="text-ink-3 hover:text-ink"
          data-testid="citations-add-toggle"
        >
          {adding ? t('citations.cancel') : t('citations.add')}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept=".bib,.bibtex,text/x-bibtex,application/x-bibtex"
          className="hidden"
          onChange={onFile}
          data-testid="citations-file-input"
        />
      </div>
    </div>
  );
};
