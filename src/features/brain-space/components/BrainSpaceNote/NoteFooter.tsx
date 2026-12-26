import type { PointerEvent as ReactPointerEvent } from 'react';
import { useTranslation } from 'react-i18next';
import type { Note } from '@/core/database/schema';
import { NoteContextMenu } from './NoteContextMenu';

interface NoteFooterProps {
  note: Note;
  menu: { x: number; y: number } | null;
  onResizePointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onDelete: () => void;
  onCloseMenu: () => void;
}

export const NoteFooter = ({
  note,
  menu,
  onResizePointerDown,
  onDelete,
  onCloseMenu,
}: NoteFooterProps) => {
  const { t } = useTranslation('screens');
  return (
    <>
      <div
        data-resize-handle
        onPointerDown={onResizePointerDown}
        className="absolute bottom-0 right-0 h-3 w-3 cursor-nwse-resize"
        aria-label={t('brainSpace.note.resize')}
        data-testid={`brain-note-${note.id}-resize-handle`}
      />
      {menu && (
        <NoteContextMenu
          x={menu.x}
          y={menu.y}
          onDelete={onDelete}
          onClose={onCloseMenu}
        />
      )}
    </>
  );
};
