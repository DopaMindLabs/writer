import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@dopamindlabs/writer-ui/dialog';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { useHelp } from '@/features/help/state/useHelp';
import { searchHelp } from '@/features/help/searchHelp';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { PaletteBody } from './HelpPalette/PaletteBody';

export const HelpPalette = () => {
  const { t, i18n } = useTranslation('help');
  const helpOpen = useHelp((s) => s.open);
  const setHelpOpen = useHelp((s) => s.setOpen);
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const trimmed = deferred.trim();
  const results = trimmed.length > 0 ? searchHelp(trimmed, i18n.language) : [];

  const handleOpenChange = (open: boolean) => {
    setHelpOpen(open);
    if (!open) setQuery('');
  };
  const close = () => {
    handleOpenChange(false);
  };

  return (
    <Dialog open={helpOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        data-testid="help-palette"
        className="top-[12%] max-w-xl translate-y-0 gap-0 p-0"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{t('palette.title')}</DialogTitle>
          <DialogDescription>{t('palette.description')}</DialogDescription>
        </DialogHeader>

        <div className="border-b border-rule px-4 py-3">
          <SearchField
            data-testid="help-palette-search"
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
            }}
            onClear={() => {
              setQuery('');
            }}
            placeholder={t('searchPlaceholder')}
            aria-label={t('searchLabel')}
          />
        </div>

        <div className="max-h-[50vh] overflow-y-auto px-4 py-2">
          <PaletteBody query={trimmed} results={results} onNavigate={close} />
        </div>

        <div className="flex items-center justify-between border-t border-rule px-4 py-2.5">
          <Link
            to={routes.help()}
            onClick={close}
            className="inline-flex items-center gap-1 text-[13px] text-ink-2 hover:text-ink"
          >
            <Icon icon="openArticle" />
            {t('openCenter')}
          </Link>
          <Eyebrow asChild>
            <span>{t('palette.hint')}</span>
          </Eyebrow>
        </div>
      </DialogContent>
    </Dialog>
  );
};
