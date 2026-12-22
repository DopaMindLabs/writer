import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  DialogPrimitiveContent,
  DialogPrimitiveOverlay,
  DialogPrimitivePortal,
  DialogPrimitiveRoot,
  DialogPrimitiveTitle,
} from '@/components/ui/dialog.primitives';
import { useUI } from '@/store/ui';
import { House } from '@/components/libs/icons';
import { Link } from '@/components/ui/Link';
import { sheetRow } from '@/components/ui/SheetRow.recipe';
import { routes } from '@/lib/routes';
import { Sidebar } from '@/components/chrome/Sidebar';
import { cn } from '@/lib/utils';
import { SpaceSwitcherButton } from './SpaceSwitcherButton';

interface MobileNavDrawerProps {
  spaceId: string;
  activeDocId: string | null;
}

export const MobileNavDrawer = ({ spaceId, activeDocId }: MobileNavDrawerProps) => {
  const { t } = useTranslation('chrome');
  const mobileNavOpen = useUI((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUI((s) => s.setMobileNavOpen);
  const location = useLocation();

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, setMobileNavOpen]);

  return (
    <DialogPrimitiveRoot open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
      <DialogPrimitivePortal>
        <DialogPrimitiveOverlay
          className={cn(
            'fixed inset-0 z-50 bg-scrim-drawer md:hidden',
            'data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
          )}
        />
        <DialogPrimitiveContent
          aria-describedby={undefined}
          onEscapeKeyDown={(event) => {
            // Radix captures Escape before the sidebar's inline add and rename fields can cancel.
            if (event.target instanceof HTMLInputElement && event.target.type === 'text') {
              event.preventDefault();
            }
          }}
          className={cn(
            'fixed inset-y-0 left-0 z-50 flex flex-col w-[min(340px,88vw)] bg-paper-2 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] shadow-overlay-drawer-start md:hidden',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left',
            'duration-200',
          )}
        >
          <DialogPrimitiveTitle className="sr-only">{t('mobileNav.title')}</DialogPrimitiveTitle>
          <Sidebar
            spaceId={spaceId}
            activeDocId={activeDocId}
            header={<SpaceSwitcherButton spaceId={spaceId} />}
            className="min-h-0 w-auto flex-1 border-r-0"
          />
          <Link
            to={routes.home()}
            data-testid="mobile-nav-home"
            className={cn(sheetRow, 'shrink-0 border-b-0 border-t border-rule')}
          >
            <House aria-hidden />
            {t('spaceSwitcher.home')}
          </Link>
        </DialogPrimitiveContent>
      </DialogPrimitivePortal>
    </DialogPrimitiveRoot>
  );
};
