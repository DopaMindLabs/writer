import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SearchField } from '@dopamindlabs/writer-ui/SearchField';
import { searchHelp } from '@/features/help/searchHelp';
import { Eyebrow } from '@dopamindlabs/writer-ui/Eyebrow';
import { HelpResultList } from './HelpSearch/HelpResultList';

export { HelpResultList } from './HelpSearch/HelpResultList';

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
              <Eyebrow asChild>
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
