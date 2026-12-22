import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Space } from '@/db/schema';
import { useBackOr } from '@/hooks/useBackOr';
import { routes } from '@/lib/routes';
import type { NavTabGroup } from './NavTabs';
import { PhoneNavBar } from './PhoneNavBar';
import { PhoneNavList } from './PhoneNavList';

/**
 * What a phone shows of a sectioned screen: the list of sections, one open
 * section, or (Help) an opening page that already links to everything.
 */
export type PhoneNavView = 'list' | 'page' | 'landing';

interface PhoneNavShellProps {
  view: PhoneNavView;
  title: string;
  /** The address of the list or opening page, which an open section returns to. */
  rootPath: string;
  space: Space | null;
  groups: NavTabGroup[];
  onSelect: (id: string) => void;
  navLabel: string;
  children: ReactNode;
}

export const PhoneNavShell = ({
  view,
  title,
  rootPath,
  space,
  groups,
  onSelect,
  navLabel,
  children,
}: PhoneNavShellProps) => {
  const { t } = useTranslation('chrome');
  const goBack = useBackOr();
  const atRoot = view !== 'page';
  const exitTo = space ? routes.spaceWrite(space.id) : routes.home();
  const exitLabel = space
    ? t('navShell.openSpace', { name: space.name, tag: space.tag })
    : t('navShell.home');
  return (
    <div className="flex h-full w-full flex-col bg-paper text-ink">
      <PhoneNavBar
        title={title}
        backTo={atRoot ? exitTo : rootPath}
        backLabel={atRoot ? exitLabel : t('navShell.back')}
        onBack={goBack}
        data-testid={atRoot ? 'nav-shell-home' : 'nav-shell-back'}
      />
      {/* Keyed so an opened section starts at its top, not where the list was left. */}
      <main key={view} id="main-content" tabIndex={-1} className="min-h-0 flex-1 overflow-auto">
        {view === 'list' ? (
          <PhoneNavList groups={groups} onSelect={onSelect} label={navLabel} />
        ) : (
          <div className="px-5 pb-[calc(3rem+env(safe-area-inset-bottom))] pt-6">{children}</div>
        )}
      </main>
    </div>
  );
};
