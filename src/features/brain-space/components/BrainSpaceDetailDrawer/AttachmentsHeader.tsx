import { Icon } from '@dopamindlabs/writer-ui/icon';
import { useTranslation } from 'react-i18next';
import { MAX_NOTE_IMAGES } from '@/features/brain-space/data/note-attachments';
import { Label } from '@dopamindlabs/writer-ui/Label';
import { cn } from '@dopamindlabs/writer-ui/cn';
import { eyebrowRecipe } from '@dopamindlabs/writer-ui/recipes';

export const AttachmentsHeader = ({ count }: { count: number }) => {
  const { t } = useTranslation('screens');
  return (
    <div className="mb-2 flex items-center justify-between">
      <Label
        tone="ink3"
        weight="regular"
        className={cn(
          eyebrowRecipe({ tone: 'inherit' }),
          'flex items-center gap-1.5',
        )}
      >
        <Icon icon="addImage" size="xs" />
        {t('brainSpace.drawer.picturesLabel')}
      </Label>
      <span
        data-testid="brain-detail-drawer-attachments-count"
        className="font-sans text-[12px] text-ink-3"
      >
        {count} / {MAX_NOTE_IMAGES}
      </span>
    </div>
  );
};
