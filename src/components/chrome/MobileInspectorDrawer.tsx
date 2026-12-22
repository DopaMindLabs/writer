import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useUI } from '@/store/ui';
import { useDocument } from '@/hooks/useDocuments';
import { DocInspector } from './DocInspector';

interface MobileInspectorDrawerProps {
  docId: string | null;
}

/**
 * Presents the DocInspector as a bottom sheet on small screens, where the
 * inline inspector panel and its topbar toggle are hidden. Opened from the
 * document menu; closes on overlay tap, Escape, or navigation.
 */
export const MobileInspectorDrawer = ({ docId }: MobileInspectorDrawerProps) => {
  const { t } = useTranslation('chrome');
  const open = useUI((s) => s.mobileInspectorOpen);
  const setOpen = useUI((s) => s.setMobileInspectorOpen);
  const doc = useDocument(docId);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, setOpen]);

  if (!doc) return null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={setOpen}
      title={t('topbar.inspector')}
      data-testid="mobile-inspector-drawer"
    >
      <DocInspector
        docName={doc.name}
        docId={doc.id}
        className="flex w-full border-l-0 bg-paper"
      />
    </BottomSheet>
  );
};
