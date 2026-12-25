import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SpaceRail } from '@/app/navigation/SpaceRail';
import { Sidebar } from '@/app/navigation/Sidebar';
import { FocusRail } from '@/app/navigation/FocusRail';
import { Topbar } from '@/app/navigation/Topbar';
import { BrainSpaceCanvas } from '@/features/brain-space/components/BrainSpaceCanvas';
import { CitationsSidePanel } from '@/features/citations';
import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { useDocuments } from '@/features/documents/hooks/useDocuments';
import { useNotes } from '@/features/brain-space/hooks/useNotes';
import { useUI } from '@/core/state/ui';
import { useAutoTour } from '@/features/onboarding';
// Temporarily unused with BrainSpaceMobileNotice (commented out below):
// import { Link } from '@dopamindlabs/writer-ui/Link';
// import { TypographyP } from '@dopamindlabs/writer-ui/typography';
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
        {/* Temporarily disabled: <BrainSpaceMobileNotice spaceId={spaceId} /> */}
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

/* Temporarily unused: BrainSpace renders its canvas on phones while we trial
   it there. Restore the render above if the canvas doesn't hold up on mobile.
const BrainSpaceMobileNotice = ({ spaceId }: { spaceId: string }) => {
  const { t } = useTranslation('screens');
  return (
    <div className="flex flex-1 items-center justify-center bg-paper px-6 py-10 md:hidden">
      <div className="max-w-sm text-center">
        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-3">
          {t('dump.title')}
        </div>
        <TypographyP variant="tagline" className="mt-3">
          {t('dump.mobileWarning')}
        </TypographyP>
        <TypographyP variant="description" className="mt-2">
          {t('dump.mobileNote')}
        </TypographyP>
        <Link
          to={routes.spaceWrite(spaceId)}
          className="mt-6 inline-block font-mono text-[11px] uppercase tracking-wider text-ink underline underline-offset-4 hover:text-ink-2"
        >
          {t('dump.openInWrite')}
        </Link>
      </div>
    </div>
  );
};
*/
