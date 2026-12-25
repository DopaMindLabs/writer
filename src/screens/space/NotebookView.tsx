import { useEffect, useState } from 'react';
import { NotebookInkPage } from '@/components/writer-notebook/ink/NotebookInkPage';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SpaceRail } from '@/components/chrome/SpaceRail';
import { Sidebar } from '@/components/chrome/Sidebar';
import { Topbar } from '@/components/chrome/Topbar';
import { MobileTabs } from '@/components/chrome/MobileTabs';
import { MobileMoreSheet } from '@/components/chrome/MobileMore';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { TypographyMuted } from '@/components/ui/typography';
import { NotebookPageControls } from '@/components/writer-notebook/NotebookPageControls';
import { NotebookPageMenu } from '@/components/writer-notebook/NotebookPageMenu';
import { NotebookPageSurface } from '@/components/writer-notebook/NotebookPageSurface';
import { NotebookProcessingStatus } from '@/components/writer-notebook/NotebookProcessingStatus';
import { NotebookToolbar } from '@/components/writer-notebook/NotebookToolbar';
import { useWriterNotebookScreenModel } from '@/hooks/useWriterNotebookScreenModel';
import { routes } from '@/lib/routes';

const usePageStrip = (model: ReturnType<typeof useWriterNotebookScreenModel>) => {
  const [visible, setVisible] = useState(true);
  const reveal = model.kind === 'ready' && (!!model.folders.draft || model.folders.failed);
  useEffect(() => { if (reveal) setVisible(true); }, [reveal]);
  return { visible, toggle: () => { setVisible(!visible); } };
};

export const NotebookView = () => {
  const { t } = useTranslation('screens');
  const model = useWriterNotebookScreenModel();
  const strip = usePageStrip(model);
  const [statusSlot, setStatusSlot] = useState<HTMLDivElement | null>(null);
  const [toolSlot, setToolSlot] = useState<HTMLDivElement | null>(null);
  if (model.kind === 'invalid') return <Navigate to={routes.home()} replace />;
  if (model.kind === 'loading') {
    return <main id="main-content"><TypographyMuted>{t('notebook.loading')}</TypographyMuted></main>;
  }
  if (model.kind === 'not-found') return <Navigate to={routes.spaceWrite(model.spaceId)} replace />;
  const { spaceId, space, notebook, pages, assets, selection, importer, actions, lastDocId } = model;

  const { selected } = selection;
  const ink = selected?.kind === 'ink';
  return (
    <div className="flex h-full w-full">
      <div className="hidden md:contents">
        <SpaceRail activeSpaceId={spaceId} />
        <Sidebar spaceId={spaceId} activeDocId={null} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar surface="notebook" spaceId={spaceId} docId={null} docName={notebook.title} spaceName={space?.name} fallbackDocId={lastDocId} trailing={<div ref={setStatusSlot} />} />
        <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-b border-rule bg-paper px-2 py-1.5 md:px-4">
          <NotebookPageControls strip={strip}
            folderName={model.folderName} pageNumber={model.pageIndex + 1} totalPages={pages.length}
            onPrevious={actions.previous} onNext={actions.next} />
          <div className="ml-auto flex items-center gap-0.5">
            <NotebookToolbar onFiles={importer.importFiles} disabled={model.folders.disableAdd}
              onBlank={model.blank.add} focusChoose={actions.focusAddAction} />
            {selected && <>
              <span aria-hidden className="mx-1.5 h-4 border-l border-rule" />
              {ink ? <div ref={setToolSlot} className="flex" /> : (
                <NotebookPageMenu folders={model.folders} canMoveEarlier={actions.canMoveEarlier} canMoveLater={actions.canMoveLater}
                  onRotate={actions.rotate} onMoveEarlier={actions.moveEarlier} onMoveLater={actions.moveLater} onDelete={actions.deletePage} />
              )}
            </>}
          </div>
        </div>
        <NotebookProcessingStatus processing={importer.processing} error={importer.error} />
        {model.blank.failed && <InlineBanner kind="error">{t('ink.addFailed')}</InlineBanner>}
        {actions.error ? <InlineBanner kind="error" title={t('notebook.pageActionError')}>{actions.error}</InlineBanner> : null}
        <NotebookPageSurface hideRail={!strip.visible} folders={model.folders} pages={pages} assets={assets} selected={selected} source={model.source} vector={model.vector} pageIndex={model.pageIndex} focusPageId={actions.focusPageId} onSelect={selection.selectPage}>
          {ink && <NotebookInkPage key={selected.id} page={selected} assets={assets} actions={{ ...actions, folders: model.folders }} statusSlot={statusSlot} toolSlot={toolSlot} />}
        </NotebookPageSurface>
        <MobileTabs spaceId={spaceId} docId={lastDocId} />
        <MobileMoreSheet spaceId={spaceId} docId={lastDocId} />
      </div>
    </div>
  );
};
