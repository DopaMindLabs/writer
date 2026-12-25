import { useCitationsPaneController } from '@/features/citations/hooks/useCitationsPaneController';
import { CitationsFooter } from './list/CitationsFooter';
import { CitationsList } from './list/CitationsList';
import { CitationsTopRegion } from './toolbar/CitationsTopRegion';

export type CitationsDensity = 'comfortable' | 'compact';

interface CitationsPaneProps {
  spaceId: string;
  spaceName?: string;
  density?: CitationsDensity;
}

const COL_TEMPLATE_COMFORTABLE =
  'md:grid md:grid-cols-[2rem_7rem_minmax(8rem,12rem)_minmax(0,1fr)_4rem_6rem_4rem]';

const COL_TEMPLATE_COMPACT =
  'md:grid md:grid-cols-[2rem_minmax(7rem,10rem)_minmax(0,1fr)_4rem]';

export const CitationsPane = ({
  spaceId,
  spaceName,
  density = 'comfortable',
}: CitationsPaneProps) => {
  const c = useCitationsPaneController(spaceId, spaceName);

  const isCompact = density === 'compact';
  const colTemplate = isCompact ? COL_TEMPLATE_COMPACT : COL_TEMPLATE_COMFORTABLE;
  const xPad = isCompact ? 'px-4' : 'px-4 md:px-10';

  return (
    <div
      className="flex h-full flex-1 flex-col overflow-hidden bg-paper"
      data-testid="citations-pane"
    >
      <CitationsTopRegion ctrl={c} spaceId={spaceId} xPad={xPad} isCompact={isCompact} />

      <CitationsList
        xPad={xPad}
        isCompact={isCompact}
        colTemplate={colTemplate}
        totalInSpace={c.totalInSpace}
        pageRows={c.rows}
        openRow={c.openRow}
        selected={c.selected}
        visibleCount={c.visibleIds.length}
        allVisibleSelected={c.allVisibleSelected}
        someVisibleSelected={c.someVisibleSelected}
        onToggleSelectAll={c.toggleSelectAllVisible}
        onToggleSelect={c.toggleSelected}
        onSetOpenRow={c.setOpenRow}
        onStatus={c.setStatus}
        onDeleteCitation={(cit) => { void c.deleteCitation(cit); }}
      />

      <CitationsFooter
        xPad={xPad}
        shown={c.totalCount}
        onThisPage={c.rows.length}
        totalCitations={c.totalInSpace}
        currentPage={c.currentPage}
        totalPages={c.totalPages}
        onExport={() => { void c.handleExport(); }}
        onSetPage={c.setPage}
      />
    </div>
  );
};
