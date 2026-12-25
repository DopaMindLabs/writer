import { SidebarCount } from '@dopamindlabs/writer-ui';
import { useTranslation } from 'react-i18next';
import { ConfirmDialog } from '@dopamindlabs/writer-ui/ConfirmDialog';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { Link } from '@dopamindlabs/writer-ui/Link';
import { InlineRenameField } from '@dopamindlabs/writer-ui/InlineRenameField';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@dopamindlabs/writer-ui/dropdown-menu';
import type { WriterNotebook } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { renameFieldProps } from './useInlineRename';
import { useNotebookRow } from './useNotebookRow';

interface WriterNotebookLinkProps {
  readonly notebook: WriterNotebook;
  readonly pageCount: number;
  readonly active: boolean;
}

export const WriterNotebookLink = ({ notebook, pageCount, active }: WriterNotebookLinkProps) => {
  const { t } = useTranslation('chrome');
  const { rename, menu, onCloseAutoFocus, beginRename, beginDelete, deleteDialog } =
    useNotebookRow(notebook, active);
  return (
    <>
      <div className={cn(
        'group -ml-px flex items-center gap-2 border-l-2 pl-5',
        active ? 'border-ink bg-paper' : 'border-transparent hover:bg-paper',
      )}>
        {rename.editing ? (
          <InlineRenameField
            variant="item"
            label={t('sidebar.notebookRenameAria', { name: notebook.title })}
            {...renameFieldProps(rename)}
          />
        ) : (
          <Link
            to={routes.writerNotebook(notebook.spaceId, notebook.id)}
            data-testid={`sidebar-writer-notebook-${notebook.id}`}
            className="flex min-w-0 flex-1 items-center gap-2 py-1.5"
          >
            <span className={cn('flex-1 truncate text-[13px]', active ? 'font-medium text-ink' : 'text-ink-2')}>
              {notebook.title}
            </span>
            <SidebarCount
              count={pageCount}
              aria-label={t('sidebar.notebookPageCount', { count: pageCount })}
            />
          </Link>
        )}
        <DropdownMenu {...menu}>
          <DropdownMenuTrigger asChild>
            <IconButton
              icon="options"
              iconSize="xs"
              strokeWidth={1.25}
              label={t('sidebar.notebookMenuAria', { name: notebook.title })}
              className="text-ink-3 transition-opacity hover:bg-transparent data-[state=open]:bg-transparent md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 md:data-[state=open]:opacity-100"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onCloseAutoFocus={onCloseAutoFocus}>
            <DropdownMenuItem onSelect={beginRename}>{t('sidebar.sectionRename')}</DropdownMenuItem>
            <DropdownMenuItem onSelect={beginDelete}>{t('sidebar.notebookDelete')}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ConfirmDialog
        {...deleteDialog}
        title={t('sidebar.deleteNotebookDialog.title')}
        description={t('sidebar.deleteNotebookDialog.description', { name: notebook.title })}
        confirmLabel={t('sidebar.deleteNotebookDialog.confirm')}
        cancelLabel={t('sidebar.deleteNotebookDialog.cancel')}
        confirmKind="dangerous"
      />
    </>
  );
};
