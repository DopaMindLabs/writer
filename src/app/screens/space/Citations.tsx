import { Navigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { Topbar } from '@/app/navigation/Topbar';
import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { useUI } from '@/core/state/ui';
import { CitationsPane } from '@/features/citations';
import { useAutoTour } from '@/features/onboarding';
import { routes } from '@/app/routes/routes';

export const CitationsScreen = () => {
  const { t } = useTranslation('screens');
  const { spaceId } = useParams<{ spaceId: string }>();
  const space = useSpace(spaceId);
  const setCurrentSpaceId = useUI((s) => s.setCurrentSpaceId);
  const lastDocId = useUI((s) => s.currentDocId);

  useAutoTour('citations', { ready: !!spaceId });

  useEffect(() => {
    if (spaceId) setCurrentSpaceId(spaceId);
  }, [spaceId, setCurrentSpaceId]);

  if (!spaceId) return <Navigate to={routes.home()} replace />;

  return (
    <div className="flex h-full w-full">
      <div className="hidden md:contents">
        <SpaceRail activeSpaceId={spaceId} />
        <Sidebar spaceId={spaceId} activeDocId={lastDocId} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          surface="citations"
          spaceId={spaceId}
          docId={null}
          docName={t('citations.title')}
          spaceName={space?.name}
          mode="write"
          fallbackDocId={lastDocId}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 flex-col overflow-hidden bg-paper"
        >
          <CitationsPane
            spaceId={spaceId}
            spaceName={space?.name}
            density="comfortable"
          />
        </main>
        <MobileTabs spaceId={spaceId} docId={lastDocId} />
        <MobileMoreSheet spaceId={spaceId} docId={lastDocId} />
      </div>
    </div>
  );
};
