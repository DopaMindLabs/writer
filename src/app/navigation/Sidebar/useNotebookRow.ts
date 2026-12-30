import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { WriterNotebook } from '@/core/database/schema';
import { routes } from '@/app/routes/routes';
import { createWriterNotebookSdk } from '@/features/notebook/adapters';
import { useDeferredMenuAction } from '@/app/navigation/useDeferredMenuAction';
import { useInlineRename } from './useInlineRename';

export const useNotebookRow = (notebook: WriterNotebook, active: boolean) => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const deferred = useDeferredMenuAction();
  const rename = useInlineRename(notebook.title, async (title) => {
    await createWriterNotebookSdk(notebook.spaceId).renameNotebook(notebook.id, title);
  });
  const beginRename = (event: Event): void => {
    event.preventDefault();
    setMenuOpen(false);
    deferred.defer(rename.beginEdit);
  };
  const beginDelete = (event: Event): void => {
    event.preventDefault();
    setMenuOpen(false);
    setDeleteOpen(true);
  };
  const deleteNotebook = async (): Promise<void> => {
    await createWriterNotebookSdk(notebook.spaceId).deleteNotebook(notebook.id);
    if (active) await navigate(routes.spaceWrite(notebook.spaceId));
  };
  const confirmDelete = (): void => {
    void deleteNotebook().catch((error: unknown) => {
      console.error('Failed to delete notebook', error);
    });
  };

  return {
    rename,
    menu: { open: menuOpen, onOpenChange: setMenuOpen },
    onCloseAutoFocus: deferred.onCloseAutoFocus,
    beginRename,
    beginDelete,
    deleteDialog: { open: deleteOpen, onOpenChange: setDeleteOpen, onConfirm: confirmDelete },
  };
};
