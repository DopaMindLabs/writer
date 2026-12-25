import { useTranslation } from 'react-i18next';
import { Check } from '@/components/libs/icons';
import { Icon } from '@/components/ui/icon';
import {
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator,
  DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
} from '@/components/ui/dropdown-menu';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';

interface DestinationProps {
  folders: NotebookFolders;
  move?: boolean;
  defer?: (action: () => void) => void;
}

export const FolderDestinations = ({ folders, move, defer }: DestinationProps) => {
  const { t } = useTranslation('screens');
  const narrow = useMediaQuery('(max-width: 599px)');
  const create = move ? folders.createAndMove : folders.create;
  const items = (
    <>
      {folders.groups.map(({ folder }) => (
        <DropdownMenuItem key={folder?.id ?? ''} disabled={move && folder?.id === folders.active.folder?.id} onSelect={() => {
          if (move) folders.movePages(folder?.id ?? null);
          else folders.open(folder?.id);
        }}>
          <span className="max-w-48 truncate">{folder?.title ?? t(move ? 'notebook.noFolder' : 'notebook.pages')}</span>
          {folder?.id === folders.active.folder?.id && <Icon icon={Check} className="ml-auto" />}
        </DropdownMenuItem>
      ))}
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => { if (defer) defer(create); else create(); }}>{t('notebook.newFolderMenu')}</DropdownMenuItem>
    </>
  );
  if (!move) return items;
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>{t('notebook.moveToFolder')}</DropdownMenuSubTrigger>
      {/* On a phone, align the submenu over its parent so the choices stay on screen. */}
      <DropdownMenuSubContent sideOffset={narrow ? -184 : 0}
        className="z-[51] max-h-[min(70dvh,26rem)] overflow-y-auto max-[600px]:w-[184px]">
        <DropdownMenuLabel className="font-sans text-xs leading-4 tracking-normal text-ink-3">{t('notebook.moveTo')}</DropdownMenuLabel>
        {items}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
};
