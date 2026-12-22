import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useUI } from '@/store/ui';
import { MobileDocMenu } from '@/components/chrome/MobileDocMenu';
import { MobileInspectorDrawer } from '@/components/chrome/MobileInspectorDrawer';
import { MenuSection } from './MenuSection';

interface MobileMoreSheetProps {
  spaceId: string | null;
  docId?: string | null;
}

export const MobileMoreSheet = ({ spaceId, docId }: MobileMoreSheetProps) => {
  const { t } = useTranslation('chrome');
  const open = useUI((s) => s.mobileMoreOpen);
  const setOpen = useUI((s) => s.setMobileMoreOpen);

  useEffect(() => () => { setOpen(false); }, [setOpen]);

  return (
    <>
      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title={t('mobileMore.title')}
        data-testid="mobile-more-sheet"
      >
        <MenuSection spaceId={spaceId} />
      </BottomSheet>
      <MobileDocMenu docId={docId ?? null} />
      <MobileInspectorDrawer docId={docId ?? null} />
    </>
  );
};
