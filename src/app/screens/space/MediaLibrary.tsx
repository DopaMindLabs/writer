import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { Topbar } from '@/app/navigation/Topbar';
import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';
import { PdfReaderFocusToggle } from '@/features/pdf-reader/components/reader/PdfReaderFocusToggle';
import { MediaLibrarySurface } from '@/features/media-library/components/MediaLibrarySurface';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { useUI } from '@/core/state/ui';
import { routes } from '@/app/routes/routes';

export const MediaLibraryScreen = () => {
  const { t } = useTranslation('screens');
  const { spaceId } = useParams<{ spaceId: string }>();
  const [searchParams] = useSearchParams();
  const focused = searchParams.get('focus') === '1';
  const space = useSpace(spaceId);
  const setCurrentSpaceId = useUI((s) => s.setCurrentSpaceId);
  const lastDocId = useUI((s) => s.currentDocId);

  useEffect(() => {
    if (spaceId) setCurrentSpaceId(spaceId);
  }, [spaceId, setCurrentSpaceId]);

  if (!spaceId) return <Navigate to={routes.home()} replace />;

  return (
    <div className="flex h-full w-full">
      {/* Focus mode folds the rails away so the list owns the full width; the
          toggle stays in the topbar so it is always reversible. */}
      {!focused && (
        <div className="hidden md:contents">
          <SpaceRail activeSpaceId={spaceId} />
          <Sidebar spaceId={spaceId} activeDocId={lastDocId} />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          spaceId={spaceId}
          docId={null}
          docName={t('mediaLibrary.title')}
          spaceName={space?.name}
          mode="write"
          fallbackDocId={lastDocId}
          trailing={<PdfReaderFocusToggle />}
        />
        <main
          id="main-content"
          tabIndex={-1}
          data-testid="media-library-screen"
          className="flex flex-1 flex-col overflow-auto bg-paper"
        >
          <MediaLibrarySurface spaceId={spaceId} />
        </main>
        <MobileTabs spaceId={spaceId} docId={lastDocId} />
        <MobileMoreSheet spaceId={spaceId} docId={lastDocId} />
      </div>
    </div>
  );
};
