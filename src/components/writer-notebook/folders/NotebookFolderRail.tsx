import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ChevronDown, Plus } from '@/components/libs/icons';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Icon } from '@/components/ui/icon';
import { InlineBanner } from '@/components/ui/InlineBanner';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';
import { FolderNameField } from './FolderNameField';
import { FolderDestinations } from './FolderDestinations';
import { NotebookFolderMenu } from './NotebookFolderMenu';
import { NotebookFolderRow } from './NotebookFolderRow';
import { PageDragContext } from './PageDragContext';

interface RailProps {
  folders: NotebookFolders;
  selectedPageId: string | null;
  thumbnails: (group: NotebookFolders['active']) => ReactNode;
}

const renderDesktop = ({ folders, thumbnails }: RailProps, t: TFunction<'screens'>) => {
  return (
    <PageDragContext folders={folders}>
      {folders.groups.map((group) => group.folder && (
        <NotebookFolderRow key={group.folder.id} folders={folders} group={group}>
          {thumbnails(group)}
        </NotebookFolderRow>
      ))}
      {folders.draft && !folders.draft.folder ? <FolderNameField folders={folders} /> :
        <Button kind="bare" size="none" className="h-7 w-full justify-start gap-1.5 pl-4 font-sans text-xs tracking-normal font-normal text-ink-3 hover:bg-paper hover:text-ink focus-visible:ring-inset"
          onClick={folders.create}><Icon icon={Plus} size="xs" />{t('notebook.newFolder')}</Button>}
      <NotebookFolderRow folders={folders} group={folders.root}>{thumbnails(folders.root)}</NotebookFolderRow>
    </PageDragContext>
  );
};

const renderMobile = ({ folders, thumbnails, selectedPageId }: RailProps, t: TFunction<'screens'>) => {
  const { folder, pages } = folders.active;
  const name = folder?.title ?? t('notebook.pages');
  const current = pages.findIndex((page) => page.id === selectedPageId) + 1;
  return (
    <>
      {folders.draft ? <FolderNameField key={folders.draft.folder?.id} folders={folders} /> : (
        <div className="flex items-center gap-2 border-b border-rule bg-paper px-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button kind="bare" size="none" aria-label={t('notebook.chooseFolder', { name })}
                className="h-10 min-w-0 flex-1 justify-start text-[13px] text-ink">
                <span className="truncate">{name}</span>
                <Icon icon={ChevronDown} size="xs" className="shrink-0 text-ink-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-h-[min(60dvh,26rem)] overflow-y-auto">
              <FolderDestinations folders={folders} />
            </DropdownMenuContent>
          </DropdownMenu>
          {current > 0 && <span className="font-sans text-xs tracking-normal text-ink-3">
            {t('notebook.pagePosition', { current, total: pages.length })}
          </span>}
          {folder && <NotebookFolderMenu folder={folder} folders={folders} />}
        </div>
      )}
      {thumbnails(folders.active)}
    </>
  );
};

export const NotebookFolderRail = (props: RailProps) => {
  const { t } = useTranslation('screens');
  const mobile = useMediaQuery('(max-width: 767px)');
  const { folders } = props;
  const { removing } = folders;
  const count = folders.groups.find((group) => group.folder?.id === removing?.id)?.pages.length ?? 0;
  return (
    <>
      {folders.failed && <InlineBanner kind="error">{t('notebook.folderError')}</InlineBanner>}
      {mobile ? renderMobile(props, t) : renderDesktop(props, t)}
      {removing && <ConfirmDialog open onOpenChange={(open) => { if (!open) folders.setRemoving(undefined); }}
        title={t('notebook.deleteFolderTitle')} description={t('notebook.deleteFolderHint', { name: removing.title, count })}
        confirmLabel={t('notebook.deleteFolder')} cancelLabel={t('notebook.cancel')} confirmKind="dangerous"
        onConfirm={() => { folders.remove(removing.id); }} />}
    </>
  );
};
