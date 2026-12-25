import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useDroppable } from '@/components/libs/dnd';
import { Button } from '@/components/ui/Button';
import { DisclosureRow } from '@/components/ui/DisclosureRow';
import { Eyebrow } from '@/components/ui/Eyebrow';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';
import { cn } from '@/lib/utils';
import { NotebookFolderMenu } from './NotebookFolderMenu';
import { FolderNameField } from './FolderNameField';

interface RowProps {
  folders: NotebookFolders;
  group: NotebookFolders['active'];
  children: ReactNode;
}

export const NotebookFolderRow = ({ folders, group, children }: RowProps) => {
  const { t } = useTranslation('screens');
  const { folder, pages } = group;
  const { setNodeRef, isOver } = useDroppable({ id: folder?.id ?? '' });
  const highlight = cn(isOver && 'bg-paper ring-1 ring-inset ring-ink');
  if (!folder) return (
    <div className="mt-2 border-t border-rule pt-1.5">
      <div ref={setNodeRef} className={highlight}>
        <Button kind="bare" size="none" className="h-6 w-full justify-between px-3 pl-4 text-ink-3 hover:text-ink focus-visible:ring-inset"
          onClick={() => { folders.open(); }}>
          <Eyebrow size={12} asChild><span>{t('notebook.pages')}</span></Eyebrow>
          <span className="font-sans text-xs tracking-normal">{pages.length}</span>
        </Button>
      </div>
      {children}
    </div>
  );
  const expanded = folders.active.folder?.id === folder.id;
  if (folders.draft?.folder?.id === folder.id) return <FolderNameField folders={folders} />;
  return (
    <div ref={setNodeRef} className={highlight}>
      <DisclosureRow label={folder.title} count={pages.length} description={t('notebook.folderCount', { count: pages.length })}
        expanded={expanded} onToggle={() => { folders.open(expanded ? undefined : folder.id); }}
        onDoubleClick={() => { folders.open(folder.id); folders.rename(folder); }}
        actions={<NotebookFolderMenu folders={folders} folder={folder} />}>
        {children}
      </DisclosureRow>
    </div>
  );
};
