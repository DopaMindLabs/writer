import { Icon } from '@dopamindlabs/writer-ui/icon';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { PRIMARY_NAV, routes } from '@/app/routes/routes';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface PageNavProps {
  showBack?: boolean;
  backTo?: string;
  /** Screen-specific actions rendered at the top right, after the primary nav. */
  actions?: ReactNode;
}

const linkClasses = 'hover:text-ink text-ink-3';
const activeLinkClasses = 'text-ink';

export const PageNav = ({ showBack = true, backTo, actions }: PageNavProps) => {
  const { t } = useTranslation('common');
  const { t: tChrome } = useTranslation('chrome');
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-4 py-4 md:px-12 md:py-5">
      {/* The spacer keeps the nav right-aligned; it reserves width only when a
          back link can occupy it, so narrow viewports keep the full width. */}
      <div className={cn('flex items-center', showBack && 'min-w-[60px]')}>
        {showBack ? (
          <Link
            data-testid="page-nav-back"
            to={backTo ?? routes.home()}
            className={cn(
              eyebrowRecipe(),
              'inline-flex items-center gap-1.5 hover:text-ink',
            )}
          >
            <Icon icon="back" size="xs" />
            {t('back')}
          </Link>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-3 md:gap-5">
        <nav
          data-testid="page-nav"
          aria-label={tChrome('pageNav.landmarkLabel')}
          className="flex items-center gap-3 font-sans text-[12px] md:gap-5"
        >
          {PRIMARY_NAV.map((item) =>
            item.external ? (
              <Link
                key={item.i18nKey}
                data-testid={`page-nav-nav-${item.i18nKey}`}
                href={item.to}
                className="hidden text-ink-3 hover:text-ink md:inline"
              >
                {t(item.i18nKey)}
              </Link>
            ) : (
              <Link
                key={item.i18nKey}
                data-testid={`page-nav-nav-${item.i18nKey}`}
                to={item.to}
                end={item.end}
                className={linkClasses}
                activeClassName={activeLinkClasses}
              >
                {t(item.i18nKey)}
              </Link>
            ),
          )}
        </nav>
        {actions}
      </div>
    </header>
  );
};
