import { Icon } from '@dopamindlabs/writer-ui/icon';
import { Button, ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';
import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';
import { useTranslation } from 'react-i18next';

interface CitationsToolbarProps {
  xPad: string;
  query: string;
  adding: boolean;
  onQueryChange: (v: string) => void;
  onToggleAdding: () => void;
  onFile: (file: File) => void;
}

export const CitationsToolbar = ({
  xPad,
  query,
  adding,
  onQueryChange,
  onToggleAdding,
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
      <div className="flex items-center gap-5 text-[12px]">
        <FileInputTrigger
          accept=".bib,.bibtex,text/x-bibtex,application/x-bibtex"
          data-testid="citations-file-input"
          onPick={([file]) => { onFile(file); }}
        >
          {(open) => (
            <Button kind="ghost" size="sm" onClick={open} data-testid="citations-upload">
              {t('citations.upload')}
            </Button>
          )}
        </FileInputTrigger>
        <ButtonBase
          onClick={onToggleAdding}
          className="inline-flex items-center gap-1 text-ink-3 hover:text-ink"
          data-testid="citations-add-toggle"
        >
          <Icon icon={adding ? 'close' : 'add'} size="xs" />
          {adding ? t('citations.cancel') : t('citations.add')}
        </ButtonBase>
      </div>
    </div>
  );
};
