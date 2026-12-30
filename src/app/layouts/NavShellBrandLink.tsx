import { useTranslation } from 'react-i18next';
import { cn } from '@dopamindlabs/writer-ui/cn';
import type { Space } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';
import { Link } from '@dopamindlabs/writer-ui/Link';

interface NavShellBrandLinkProps {
  isSpace: boolean;
  space: Space | null;
}

const BADGE_BOX_CLASS =
  'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-md';

const brandBadgeClasses = (isSpace: boolean): string =>
  isSpace
    ? 'bg-ink font-sans text-[12px] font-medium text-paper'
    : 'border border-rule font-serif text-[16px] text-ink';

/** The badge replaces the home link on mobile while the space rail is hidden. */
export const NavShellBrandLink = ({ isSpace, space }: NavShellBrandLinkProps) => {
  const { t } = useTranslation('chrome');
  const badge = isSpace ? space?.tag ?? '·' : 'L';
  const spaceHref = space ? routes.spaceWrite(space.id) : null;
  const href = isSpace ? spaceHref : routes.home();

  if (!href) {
    return (
      <div className={cn(BADGE_BOX_CLASS, brandBadgeClasses(isSpace))} aria-hidden>
        {badge}
      </div>
    );
  }

  const label = isSpace
    ? t('navShell.openSpace', { name: space?.name ?? '', tag: badge })
    : t('navShell.home');

  return (
    <Link
      to={href}
      data-testid="nav-shell-home"
      aria-label={label}
      className={cn(
        BADGE_BOX_CLASS,
        brandBadgeClasses(isSpace),
        'transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ink',
        isSpace ? 'hover:bg-ink-2' : 'hover:bg-paper',
      )}
    >
      {badge}
    </Link>
  );
};
