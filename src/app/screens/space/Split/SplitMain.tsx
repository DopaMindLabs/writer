import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Topbar } from '@/app/navigation/Topbar';
import { CitationsSidePanel } from '@/features/citations';
import { useSpace } from '@/features/spaces';
import { useDocument } from '@/features/documents/queries';
import type { Doc } from '@/core/database/schema';
import {
  BRAIN_SPACE_PANE,
  CITATIONS_PANE,
  LIBRARY_PANE,
  MEDIA_PANE_PREFIX,
  isSpecialPane,
} from './splitPaneConfig';
import { SplitPanes } from '@dopamindlabs/writer-ui/SplitPanes';
import { useUI } from '@/core/state/ui';
import { SplitLeftPane } from './SplitLeftPane';
import { SplitRightHeader } from './SplitRightHeader';
import { SplitRightContent } from './SplitRightContent';
import { SplitMobileChrome } from './SplitMobileChrome';

const resolveRightPane = (withParam: string | null) => ({
  rightIsBrainSpace: withParam === BRAIN_SPACE_PANE,
  rightIsCitations: withParam === CITATIONS_PANE,
  rightIsLibrary: withParam === LIBRARY_PANE,
  rightMediaId: withParam?.startsWith(MEDIA_PANE_PREFIX)
    ? withParam.slice(MEDIA_PANE_PREFIX.length)
    : null,
  rightIsSpecial: withParam !== null && isSpecialPane(withParam),
});

/** Writes the right pane's `with` URL param in place (replace, not push). */
const useSetPane = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  return (value: string) => {
    const next = new URLSearchParams(searchParams);
    next.set('with', value);
    setSearchParams(next, { replace: true });
  };
};

export const SplitMain = ({
  spaceId,
  docId,
  withParam,
  candidates,
}: {
  spaceId: string;
  docId: string;
  withParam: string | null;
  candidates: Doc[];
}) => {
  const { t } = useTranslation('screens');
  const space = useSpace(spaceId);
  const leftDoc = useDocument(docId);
  const pane = resolveRightPane(withParam);
  const rightDoc = useDocument(pane.rightIsSpecial ? null : withParam);
  const setPane = useSetPane();
  const divider = useUI((state) => state.splitDividerPct);
  const setDivider = useUI((state) => state.setSplitDividerPct);

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <Topbar
        spaceId={spaceId}
        docId={docId}
        docName={leftDoc?.name}
        spaceName={space?.name}
        mode="split"
      />
      <SplitPanes
        id="main-content"
        value={divider}
        onChange={setDivider}
        dividerLabel={t('split.dividerAria')}
        leftHeader={<span>{t('split.leftPrefix')} {leftDoc?.name ?? '…'}</span>}
        leftContent={<SplitLeftPane leftDoc={leftDoc} />}
        rightHeader={
          <SplitRightHeader
            candidates={candidates}
            withParam={withParam}
            onPickRight={(event) => { setPane(event.target.value); }}
          />
        }
        rightContent={
          <SplitRightContent
            spaceId={spaceId}
            spaceName={space?.name}
            rightIsBrainSpace={pane.rightIsBrainSpace}
            rightIsCitations={pane.rightIsCitations}
            rightIsLibrary={pane.rightIsLibrary}
            rightMediaId={pane.rightMediaId}
            rightDoc={rightDoc}
            onSetPane={setPane}
          />
        }
        aside={<CitationsSidePanel spaceId={spaceId} />}
      />
      <SplitMobileChrome spaceId={spaceId} docId={docId} />
    </div>
  );
};
