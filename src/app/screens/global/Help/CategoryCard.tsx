import { useTranslation } from 'react-i18next';
import { Card } from '@dopamindlabs/writer-ui/card';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { getArticlesByCategory, getHelpDoc, type HelpCategory } from '@/features/help';
import { SectionLabel } from '@dopamindlabs/writer-ui/SectionLabel';

interface CategoryCardProps {
  readonly category: HelpCategory;
  readonly locale: string;
}

export const CategoryCard = ({ category, locale }: CategoryCardProps) => {
  const { t } = useTranslation('help');
  const articles = getArticlesByCategory(category.id);
  return (
    <Card className="p-4">
      <SectionLabel>{t(`categories.${category.id}`)}</SectionLabel>
      <ul className="mt-2 space-y-1">
        {articles.map((article) => {
          const doc = getHelpDoc(article.slug, locale);
          if (!doc) return null;
          return (
            <li key={article.slug}>
              <Link
                to={routes.helpArticle(article.slug)}
                className="text-[15px] text-ink-2 hover:text-ink"
              >
                {doc.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};
