import { useTranslation } from 'react-i18next';
import { IMAGE_ACCEPT_ATTR, MAX_NOTE_IMAGES } from '@/features/brain-space/data/note-attachments';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { Icon } from '@dopamindlabs/writer-ui/icon';
import { FileInputTrigger } from '@dopamindlabs/writer-ui/FileInputTrigger';

interface AttachmentsUploadProps {
  atLimit: boolean;
  onPick: (files: File[]) => void;
}

export const AttachmentsUpload = ({ atLimit, onPick }: AttachmentsUploadProps) => {
  const { t } = useTranslation('screens');
  return (
    <>
      <FileInputTrigger
        accept={IMAGE_ACCEPT_ATTR}
        multiple
        disabled={atLimit}
        onPick={onPick}
        data-testid="brain-detail-drawer-attachments-input"
      >
        {(open) => (
          <Button
            kind="secondary"
            size="sm"
            disabled={atLimit}
            onClick={open}
            data-testid="brain-detail-drawer-attachments-upload"
            className="gap-1.5 px-3 py-1.5 font-sans text-[12px]"
          >
            <Icon icon="addImage" size="xs" />
            {t('brainSpace.drawer.addPicture')}
          </Button>
        )}
      </FileInputTrigger>
      {atLimit && (
        <p
          data-testid="brain-detail-drawer-attachments-limit-hint"
          className="mt-1.5 font-sans text-[12px] text-ink-3"
        >
          {t('brainSpace.drawer.pictureLimitHint', { count: MAX_NOTE_IMAGES })}
        </p>
      )}
    </>
  );
};
