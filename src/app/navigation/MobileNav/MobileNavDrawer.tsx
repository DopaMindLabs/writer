import { useEffect, useRef } from 'react';
import { NavigationType, useLocation, useNavigationType } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  DialogPrimitiveContent,
  DialogPrimitiveOverlay,
  DialogPrimitivePortal,
  DialogPrimitiveRoot,
  DialogPrimitiveTitle,
} from '@dopamindlabs/writer-ui/Dialog.primitives';
import { useUI } from '@/core/state/ui';
import { routes } from '@/app/routes/routes';
import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { cn } from '@dopamindlabs/writer-ui/cn';

interface MobileNavDrawerProps {
  spaceId: string;
  activeDocId: string | null;
}

export const MobileNavDrawer = ({ spaceId, activeDocId }: MobileNavDrawerProps) => {
  const { t } = useTranslation('chrome');
  const mobileNavOpen = useUI((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUI((s) => s.setMobileNavOpen);
  const { pathname } = useLocation();
  const navigation = useNavigationType();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if (previousPath.current === pathname) return;
    // Resolving the first document can finish after the user opens the drawer.
    const firstDocument =
      navigation === NavigationType.Replace &&
      previousPath.current === routes.spaceWrite(spaceId) &&
      activeDocId !== null &&
      pathname === routes.docWrite(spaceId, activeDocId);
    previousPath.current = pathname;
    if (!firstDocument) setMobileNavOpen(false);
  }, [pathname, navigation, spaceId, activeDocId, setMobileNavOpen]);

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
            'fixed inset-y-0 left-0 z-50 flex w-[min(320px,85vw)] bg-paper-2 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] shadow-overlay-drawer-start md:hidden',
            'data-[state=open]:animate-in data-[state=closed]:animate-out',
            'data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left',
            'duration-200',
          )}
        >
          <DialogPrimitiveTitle className="sr-only">{t('mobileNav.title')}</DialogPrimitiveTitle>
          <SpaceRail activeSpaceId={spaceId} />
          <Sidebar
            spaceId={spaceId}
            activeDocId={activeDocId}
            className="w-auto flex-1 border-r-0"
          />
        </DialogPrimitiveContent>
      </DialogPrimitivePortal>
    </DialogPrimitiveRoot>
  );
};
