import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deleteNoteWithCascade } from '@/core/database/seed';
import { useUI } from '@/core/state/ui';
import type { Note } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';

export const useNoteActions = (note: Note, spaceId: string) => {
  const navigate = useNavigate();
  const openDetail = useUI((s) => s.openDetail);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);

  const onOpenDetail = (e: React.MouseEvent) => {
    e.stopPropagation();
    openDetail(note.id);
  };

  const onDocLinkClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (note.linkedDocId) void navigate(routes.docWrite(spaceId, note.linkedDocId));
  };

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY });
  };

  const onDeleteFromMenu = async () => {
    setMenu(null);
    await deleteNoteWithCascade(note.id);
  };

  return {
    menu,
    setMenu,
    onOpenDetail,
    onDocLinkClick,
    onContextMenu,
    onDeleteFromMenu,
  };
};
