import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useEffect, useMemo } from 'react';
import { useDocuments } from '@/features/documents/queries';
import { useUI } from '@/core/state/ui';
import { routes } from '@/app/routes/routes';
import { BRAIN_SPACE_PANE, isSpecialPane } from './Split/splitPaneConfig';
import { SplitRails } from './Split/SplitRails';
import { SplitMain } from './Split/SplitMain';

export const SplitScreen = () => {
  const { spaceId, docId } = useParams<{ spaceId: string; docId: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const focus = searchParams.get('focus') === '1';
  const withParam = searchParams.get('with');

  const docs = useDocuments(spaceId);
  const setCurrentSpaceId = useUI((s) => s.setCurrentSpaceId);
  const setCurrentDocId = useUI((s) => s.setCurrentDocId);

  useEffect(() => {
    if (spaceId) setCurrentSpaceId(spaceId);
  }, [spaceId, setCurrentSpaceId]);

  useEffect(() => {
    if (docId) setCurrentDocId(docId);
  }, [docId, setCurrentDocId]);

  const candidates = useMemo(
    () => (docs ?? []).filter((d) => d.id !== docId),
    [docs, docId],
  );

  useEffect(() => {
    if (!docId) return;
    const setDefault = () => {
      const next = new URLSearchParams(searchParams);
      next.set('with', BRAIN_SPACE_PANE);
      setSearchParams(next, { replace: true });
    };
    if (!withParam) {
      setDefault();
      return;
    }
    if (isSpecialPane(withParam)) return;
    if (candidates.length === 0) return;
    if (candidates.some((d) => d.id === withParam)) return;
    setDefault();
  }, [docId, candidates, withParam, searchParams, setSearchParams]);

  if (!spaceId || !docId) return <Navigate to={routes.home()} replace />;

  return (
    <div className="flex h-full w-full">
      <SplitRails spaceId={spaceId} docId={docId} focus={focus} />
      <SplitMain
        spaceId={spaceId}
        docId={docId}
        withParam={withParam}
        candidates={candidates}
      />
    </div>
  );
};
