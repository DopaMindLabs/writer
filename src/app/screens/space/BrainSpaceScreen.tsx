import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { FocusRail } from '@/app/navigation/FocusRail';
import { Topbar } from '@/app/navigation/Topbar';
import { BrainSpaceCanvas } from '@/features/brain-space';
import { CitationsSidePanel } from '@/features/citations';
import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';
import { useSpace } from '@/features/spaces';
import { useDocuments } from '@/features/documents/queries';
import { useNotes } from '@/features/brain-space/notes';
import { useUI } from '@/core/state/ui';
import { useAutoTour } from '@/features/onboarding';
import { routes } from '@/app/routes/routes';

export const BrainSpaceScreen = () => {
  const { t } = useTranslation('screens');
  const { spaceId } = useParams<{ spaceId: string }>();
  const [searchParams] = useSearchParams();
  const focus = searchParams.get('focus') === '1';
  const space = useSpace(spaceId);
  const notes = useNotes(spaceId);
  const docs = useDocuments(spaceId);
  const lastDocId = useUI((s) => s.currentDocId);
  const setCurrentSpaceId = useUI((s) => s.setCurrentSpaceId);

  useAutoTour('brainspace', { ready: !!spaceId && !focus });

  useEffect(() => {
    if (spaceId) setCurrentSpaceId(spaceId);
  }, [spaceId, setCurrentSpaceId]);

  const fallbackDocId = useMemo(() => {
    const list = docs ?? [];
    if (lastDocId && list.some((d) => d.id === lastDocId)) return lastDocId;
    return list[0]?.id ?? null;
  }, [docs, lastDocId]);

  if (!spaceId) return <Navigate to={routes.home()} replace />;

  return (
    <div className="flex h-full w-full">
      <div className="hidden md:contents">
        {focus ? (
          <FocusRail activeSpaceId={spaceId} />
        ) : (
          <>
            <SpaceRail activeSpaceId={spaceId} />
            <Sidebar spaceId={spaceId} activeDocId={null} />
          </>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          spaceId={spaceId}
          docId={null}
          docName={t('dump.headerCount', { count: notes.length })}
          spaceName={space?.name}
          mode="dump"
          fallbackDocId={fallbackDocId}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex flex-1 overflow-hidden"
        >
          <BrainSpaceCanvas spaceId={spaceId} />
          <CitationsSidePanel spaceId={spaceId} />
        </main>
        {!focus && (
          <>
            <MobileTabs spaceId={spaceId} docId={fallbackDocId} />
            <MobileMoreSheet spaceId={spaceId} docId={fallbackDocId} />
          </>
        )}
      </div>
    </div>
  );
};
