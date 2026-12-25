import { Navigate, useParams } from 'react-router-dom';
import { useEffect } from 'react';
import { FocusRail } from '@/app/navigation/FocusRail';
import { Topbar } from '@/app/navigation/Topbar';
import { WriteSurface } from '@/features/writing/components/WriteSurface';
import { ReadInspector } from '@/features/reading';
import { CitationsSidePanel } from '@/features/citations';
import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';
import { useSpace } from '@/features/spaces/hooks/useSpaces';
import { useDocument } from '@/features/documents/hooks/useDocuments';
import { useUI } from '@/core/state/ui';
import { isLockedStatus } from '@/features/document-inspector/utils/status';
import { routes } from '@/app/routes/routes';

export const ReadScreen = () => {
  const { spaceId, docId } = useParams<{ spaceId: string; docId: string }>();
  const space = useSpace(spaceId);
  const doc = useDocument(docId);
  const setCurrentSpaceId = useUI((s) => s.setCurrentSpaceId);
  const setCurrentDocId = useUI((s) => s.setCurrentDocId);
  const citationsDrawerOpen = useUI((s) => s.citationsDrawerOpen);
  const inspectorMode = useUI((s) => s.inspectorMode);

  useEffect(() => {
    if (spaceId) setCurrentSpaceId(spaceId);
  }, [spaceId, setCurrentSpaceId]);

  useEffect(() => {
    if (docId) setCurrentDocId(docId);
  }, [docId, setCurrentDocId]);

  if (!spaceId || !docId) return <Navigate to={routes.home()} replace />;

  return (
    <div className="flex h-full w-full">
      <div className="hidden md:contents">
        <FocusRail activeSpaceId={spaceId} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          spaceId={spaceId}
          docId={docId}
          docName={doc?.name}
          spaceName={space?.name}
          mode="read"
        />
        <main id="main-content" tabIndex={-1} className="flex flex-1 overflow-hidden">
          {doc && (
            <WriteSurface
              doc={doc}
              mode="read"
              locked={isLockedStatus(doc.meta.status)}
            />
          )}
          <CitationsSidePanel spaceId={spaceId} />
          <ReadInspector
            doc={doc}
            inspectorMode={inspectorMode}
            citationsDrawerOpen={citationsDrawerOpen}
          />
        </main>
        <MobileTabs spaceId={spaceId} docId={docId} />
        <MobileMoreSheet spaceId={spaceId} docId={docId} />
      </div>
    </div>
  );
};
