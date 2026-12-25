import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  DndContext, DragOverlay, MouseSensor, pointerWithin, useSensor, useSensors,
} from '@/components/libs/dnd';
import type { NotebookFolders } from '@/hooks/useNotebookFolders';

export const PageDragContext = ({ folders, children }: { folders: NotebookFolders; children: ReactNode }) => {
  const { t } = useTranslation('screens');
  const [ids, setIds] = useState<readonly string[]>([]);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 5 } }));
  return (
    <DndContext sensors={sensors} collisionDetection={pointerWithin}
      onDragStart={({ active }) => {
        const id = String(active.id);
        setIds(folders.picked.includes(id) ? folders.picked : [id]);
      }}
      onDragCancel={() => { setIds([]); }}
      onDragEnd={({ over }) => {
        const destination = folders.groups.find(({ folder }) => (folder?.id ?? '') === over?.id);
        if (destination) folders.movePages(destination.folder?.id ?? null, ids);
        setIds([]);
      }}>
      {children}
      <DragOverlay dropAnimation={null} className="pointer-events-none">
        {ids.length > 0 && <div className="h-24 w-16 border border-ink bg-paper p-1 shadow-overlay-popover">
          <div className="h-full bg-paper-2" />
          <span className="absolute -left-2 -top-2 whitespace-nowrap bg-ink px-1.5 py-0.5 font-sans text-xs tracking-normal text-paper">
            {t('notebook.folderCount', { count: ids.length })}
          </span>
        </div>}
      </DragOverlay>
    </DndContext>
  );
};
