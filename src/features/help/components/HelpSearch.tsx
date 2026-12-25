import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { searchHelp, type HelpSearchResult } from '@/features/help/search';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';

interface HelpResultListProps {
  readonly results: readonly HelpSearchResult[];
  readonly onNavigate?: () => void;
}

export const HelpResultList = ({ results, onNavigate }: HelpResultListProps) => {
  const { t } = useTranslation('help');
  return (
    <ul data-testid="help-results" className="divide-y divide-rule">
      {results.map((result) => (
        <li key={result.slug}>
          <Link
            to={routes.helpArticle(result.slug)}
            onClick={onNavigate}
            className="block py-3 hover:bg-paper-2"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-medium text-ink">
                {result.title}
              </span>
              <Eyebrow asChild tone="ink4">
                <span className="shrink-0">
                  {t(`categories.${result.category}`)}
                </span>
              </Eyebrow>
            </div>
            <p className="mt-1 line-clamp-2 text-[13px] text-ink-3">
              {result.excerpt}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
};

export const HelpSearch = () => {
  const { t, i18n } = useTranslation('help');
  const [query, setQuery] = useState('');
  const deferred = useDeferredValue(query);
  const trimmed = deferred.trim();
  const results = trimmed.length > 0 ? searchHelp(trimmed, i18n.language) : [];

  return (
    <div>
      <SearchField
        data-testid="help-search"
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
      {trimmed.length > 0 ? (
        <div className="mt-4">
          {results.length > 0 ? (
            <>
              <Eyebrow asChild tone="ink4">
                <p className="mb-1">
                  {t('resultsCount', { count: results.length })}
                </p>
              </Eyebrow>
              <HelpResultList results={results} />
            </>
          ) : (
            <p className="text-[14px] text-ink-3">
              {t('noResults', { query: trimmed })}
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
};
