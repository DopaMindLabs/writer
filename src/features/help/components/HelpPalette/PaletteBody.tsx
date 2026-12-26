import { useTranslation } from 'react-i18next';
import type { HelpSearchResult } from '@/features/help/searchHelp';
import { HelpResultList } from '@/features/help/components/HelpSearch';
import { ShortcutsList } from './ShortcutsList';

interface PaletteBodyProps {
  readonly query: string;
  readonly results: readonly HelpSearchResult[];
  readonly onNavigate: () => void;
}

export const PaletteBody = ({ query, results, onNavigate }: PaletteBodyProps) => {
  const { t } = useTranslation('help');
  if (query.length === 0) return <ShortcutsList />;
  if (results.length === 0) {
    return (
      <p className="py-4 text-[14px] text-ink-3">{t('noResults', { query })}</p>
    );
  }
  return <HelpResultList results={results} onNavigate={onNavigate} />;
};
