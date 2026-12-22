import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { Space } from '@/db/schema';
import { SpaceRail } from './SpaceRail';
import { NavShellHeader, type NavShellVariant } from './NavShellHeader';
import { NavTabs, type NavTabGroup } from './NavTabs';
import { PhoneNavShell, type PhoneNavView } from './PhoneNavShell';
import { useIsPhone } from '@/hooks/useIsPhone';

interface NavShellProps {
  variant: NavShellVariant;
  groups: NavTabGroup[];
  active: string;
  onSelect: (id: string) => void;
  children: ReactNode;
  space?: Space | null;
  activeSpaceId?: string | null;
  subtitle?: string;
  navLabel?: string;
  /** What a phone shows, and the address its open sections return to. */
  phone: { view: PhoneNavView; title: string; rootPath: string };
}

export const NavShell = ({
  variant,
  groups,
  active,
  onSelect,
  children,
  space = null,
  activeSpaceId = null,
  subtitle,
  navLabel,
  phone,
}: NavShellProps) => {
  const { t } = useTranslation('chrome');
  const isPhone = useIsPhone();
  const label = navLabel ?? t('navShell.sections');

  if (isPhone) {
    return (
      <PhoneNavShell {...phone} space={space} groups={groups} onSelect={onSelect} navLabel={label}>
        {children}
      </PhoneNavShell>
    );
  }

  return (
    <div className="flex h-full w-full bg-paper text-ink">
      <div className="flex">
        <SpaceRail activeSpaceId={activeSpaceId} />
      </div>
      <div className="flex min-h-0 min-w-0 flex-1">
        <div className="flex min-h-0 min-w-0 shrink-0 flex-col border-r border-rule bg-paper-2 w-[240px]">
          <NavShellHeader
            variant={variant}
            space={space}
            subtitleOverride={subtitle}
          />
          <NavTabs
            groups={groups}
            active={active}
            onSelect={onSelect}
            label={label}
          />
        </div>
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-auto bg-paper"
        >
          <div className="max-w-[880px] px-12 pb-20 pt-9">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
