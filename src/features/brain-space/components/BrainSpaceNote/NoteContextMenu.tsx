import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';

interface NoteContextMenuProps {
  x: number;
  y: number;
  onDelete: () => void;
  onClose: () => void;
}

export const NoteContextMenu = ({ x, y, onDelete, onClose }: NoteContextMenuProps) => {
  const { t } = useTranslation('screens');
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-note-context-menu]')) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div
      data-note-context-menu
      data-testid="brain-note-context-menu"
      role="menu"
      style={{ left: x, top: y }}
      className="fixed z-50 min-w-[10rem] border border-ink bg-paper py-1 shadow-overlay-popover"
    >
      <ButtonBase
        role="menuitem"
        onClick={onDelete}
        data-testid="brain-note-context-menu-delete"
        className="flex w-full items-center gap-2 px-3 py-1.5 text-left font-sans text-[12px] text-[color:var(--danger)] transition-colors hover:bg-[color:var(--danger-bg)]"
      >
        <Icon icon="delete" className="text-[color:var(--danger)]" />
        {t('brainSpace.note.deleteNote')}
      </ButtonBase>
    </div>,
    document.body,
  );
};
