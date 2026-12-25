import { MobileTabs } from '@/app/navigation/MobileTabs';
import { MobileMoreSheet } from '@/app/navigation/MobileMore';

export const SplitMobileChrome = ({
  spaceId,
  docId,
}: {
  spaceId: string;
  docId: string;
}) => (
  <>
    <MobileTabs spaceId={spaceId} docId={docId} />
    <MobileMoreSheet spaceId={spaceId} docId={docId} />
  </>
);
