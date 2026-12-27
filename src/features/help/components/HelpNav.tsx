import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { routes } from '@/app/routes/routes';
import {
  getArticlesByCategory,
  HELP_CATEGORIES,
  type HelpCategory,
} from '@/features/help/registry';
import { getHelpDoc } from '@/features/help/content';
import { SectionLabel } from '@dopamindlabs/writer-ui/SectionLabel';

interface CategorySectionProps {
  readonly category: HelpCategory;
  readonly locale: string;
}

const CategorySection = ({ category, locale }: CategorySectionProps) => {
  const { t } = useTranslation('help');
  const articles = getArticlesByCategory(category.id);
  return (
    <div className="mb-5">
      <SectionLabel className="flex items-center gap-2 px-3">
        <Icon icon={category.id} size="xs" />
        {t(`categories.${category.id}`)}
      </SectionLabel>
      <ul className="mt-1.5">
        {articles.map((article) => {
          const doc = getHelpDoc(article.slug, locale);
          if (!doc) return null;
          return (
            <li key={article.slug}>
              <Link
                to={routes.helpArticle(article.slug)}
                className={cn(
                  'block border-l-2 border-transparent py-1.5 pl-5 pr-3 text-[14px] text-ink-2 hover:text-ink',
                )}
                activeClassName="border-accent font-medium text-ink"
              >
                {doc.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export const HelpNav = () => {
  const { t, i18n } = useTranslation('help');
  const locale = i18n.language;
  return (
    <nav aria-label={t('topicsLabel')} className="py-2">
      {HELP_CATEGORIES.map((category) => (
        <CategorySection key={category.id} category={category} locale={locale} />
      ))}
    </nav>
  );
};
