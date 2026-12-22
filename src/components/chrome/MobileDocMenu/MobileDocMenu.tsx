import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { DeleteDocDialog } from '@/components/chrome/DeleteDocDialog';
import { useDocument } from '@/hooks/useDocuments';
import { useUI } from '@/store/ui';
import { DocMenuList } from './DocMenuList';
import { DocMoveList } from './DocMoveList';
import { DocRenameForm } from './DocRenameForm';
import type { DocMenuView } from './MobileDocMenu.types';

/**
 * Everything about the open document in one phone sheet. Rename and move swap
 * the sheet's body in place, so the person never leaves the document.
 */
export const MobileDocMenu = ({ docId }: { docId: string | null }) => {
  const { t } = useTranslation('chrome');
  const open = useUI((s) => s.mobileDocMenuOpen);
  const setOpen = useUI((s) => s.setMobileDocMenuOpen);
  const doc = useDocument(docId);
  const { pathname } = useLocation();
  const [view, setView] = useState<DocMenuView>('menu');
  const [deleteOpen, setDeleteOpen] = useState(false);

  useEffect(() => { setOpen(false); }, [pathname, setOpen]);
  useEffect(() => { if (open) setView('menu'); }, [open]);

  if (!doc) return null;
  const close = () => { setOpen(false); };
  const titles: Record<DocMenuView, string> = {
    menu: doc.name,
    rename: t('docMenu.rename'),
    move: t('docMenu.move'),
  };

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title={titles[view]}
        data-testid="mobile-doc-menu"
      >
        {view === 'menu' && (
          <DocMenuList
            doc={doc}
            onView={setView}
            onClose={close}
            onDelete={() => { setDeleteOpen(true); }}
          />
        )}
        {view === 'rename' && <DocRenameForm doc={doc} onDone={close} />}
        {view === 'move' && <DocMoveList doc={doc} onDone={close} />}
      </BottomSheet>
      <DeleteDocDialog doc={doc} isActiveDoc open={deleteOpen} onOpenChange={setDeleteOpen} />
    </>
  );
};
