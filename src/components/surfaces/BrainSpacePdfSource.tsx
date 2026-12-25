import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from '@dopamindlabs/writer-ui/icons';
import { IconButton } from '@dopamindlabs/writer-ui/icon';
import { TypographyP } from '@dopamindlabs/writer-ui/typography';
import { useMediaItem } from '@/features/media-library/hooks/useMediaItem';
import { routes } from '@/app/routes/routes';

interface BrainSpacePdfSourceProps {
  spaceId: string;
  mediaId?: string;
}

/** Resolve the name locally so a synced card never carries the PDF filename. */
export const BrainSpacePdfSource = ({ spaceId, mediaId }: BrainSpacePdfSourceProps) => {
  const { t } = useTranslation('screens');
  const navigate = useNavigate();
  const nameId = useId();
  const item = useMediaItem(mediaId, spaceId);
  if (item === undefined) return null;
  if (item === null) {
    return (
      <TypographyP variant="caption" className="text-ink-2" role="status">
        {t('brainSpace.note.pdfUnavailable')}
      </TypographyP>
    );
  }
  return (
    <div className="flex items-center gap-1">
      <TypographyP id={nameId} variant="caption" title={item.name} className="min-w-0 flex-1 truncate text-ink">
        {item.name}
      </TypographyP>
      <IconButton
        data-no-drag
        icon={ExternalLink}
        label={t('brainSpace.note.openLinkedPdf')}
        aria-describedby={nameId}
        title={t('brainSpace.note.openLinkedPdf')}
        className="shrink-0 text-ink-2"
        onPointerDown={(event) => { event.stopPropagation(); }}
        onClick={(event) => {
          event.stopPropagation();
          void navigate(routes.mediaView(spaceId, item.id));
        }}
      />
    </div>
  );
};
