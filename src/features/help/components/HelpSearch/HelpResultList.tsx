import { useTranslation } from 'react-i18next';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import type { HelpSearchResult } from '@/features/help/searchHelp';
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
              <Eyebrow asChild>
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
