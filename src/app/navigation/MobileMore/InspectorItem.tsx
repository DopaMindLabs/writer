import { ButtonBase } from '@dopamindlabs/writer-ui/Button';
import { useTranslation } from 'react-i18next';
import { DialogPrimitiveClose } from '@dopamindlabs/writer-ui/dialog-parts';
import { useUI } from '@/core/state/ui';

export const InspectorItem = () => {
  const { t } = useTranslation('chrome');
  const setMobileInspectorOpen = useUI((s) => s.setMobileInspectorOpen);
  return (
    <li>
      <DialogPrimitiveClose asChild>
        <ButtonBase
          data-testid="mobile-more-inspector"
          onClick={() => { setMobileInspectorOpen(true); }}
          className="flex w-full items-center border-b border-rule/60 px-1 py-3 text-left text-[14px] text-ink hover:bg-paper-2"
        >
          {t('topbar.inspector')}
        </ButtonBase>
      </DialogPrimitiveClose>
    </li>
  );
};
