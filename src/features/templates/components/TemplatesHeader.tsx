import { ArrowLeftIcon, cn, Eyebrow, Icon } from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { routes } from '@/app/routes/routes';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

/** The New-space screen header: a back link home and the screen label. */
export const TemplatesHeader = () => {
  const { t } = useTranslation('screens');
  return (
    <header className="flex items-center justify-between border-b border-rule px-4 py-3 md:px-12 md:py-5">
      <Link
        data-testid="templates-back"
        to={routes.home()}
        className={cn(
          eyebrowRecipe(),
          'inline-flex items-center gap-1.5 hover:text-ink',
        )}
      >
        <Icon icon={ArrowLeftIcon} size="xs" />
        {t('templates.back')}
      </Link>
      <Eyebrow>{t('templates.newSpace')}</Eyebrow>
    </header>
  );
};
