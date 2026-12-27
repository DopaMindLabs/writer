import { useTranslation } from 'react-i18next';
import type { NotebookFolder } from 'writer-notebook/core';
import { MoreVertical, Plus, X } from '@/components/libs/icons';
import { Icon, IconButton } from '@/components/ui/icon';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';

export const NotebookFolderMenu = ({ folders, folder }: { folders: NotebookFolders; folder: NotebookFolder }) => {
  const { t } = useTranslation('screens');
  const index = folders.groups.findIndex((group) => group.folder?.id === folder.id);
  const add = () => { folders.addPage(folder.id); };
  return (
    <>
      <IconButton icon={Plus} iconSize="xs" className="size-6" disabled={folders.disableAdd}
        label={t('notebook.newPageIn', { name: folder.title })} onClick={add} />
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton className="size-6 data-[state=open]:bg-ink data-[state=open]:text-paper"
              icon={MoreVertical} iconSize="xs" label={t('notebook.folderOptions', { name: folder.title })} />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="notebook-actions w-[184px]">
          <DropdownMenuItem disabled={folders.disableAdd} onSelect={add}>{t('notebook.newPage')}</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { folders.rename(folder); }}>{t('notebook.rename')}</DropdownMenuItem>
          <DropdownMenuItem disabled={index === 0} onSelect={() => { folders.reorder(folder.id, -1); }}>
            {t('notebook.moveUp')}
          </DropdownMenuItem>
          <DropdownMenuItem disabled={index === folders.groups.length - 2} onSelect={() => { folders.reorder(folder.id, 1); }}>
            {t('notebook.moveDown')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => { folders.setRemoving(folder); }}>
            <Icon icon={X} size="xs" />{t('notebook.deleteFolderMenu')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
