import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from '@/components/libs/icons';
import { IconButton } from '@/components/ui/icon';
import { TypographyP } from '@/components/ui/typography';
import {useResearchPaper} from '@/hooks/useResearchPaper';
import { useMediaItem } from '@/hooks/useMediaItem';
import { routes } from '@/lib/routes';

interface BrainSpacePdfSourceProps {
  spaceId: string;
  mediaId?: string;
}

/** Resolve the name locally so a synced card never carries the PDF filename. */
export const BrainSpacePdfSource = ({ spaceId, mediaId }: BrainSpacePdfSourceProps) => {
  const { t } = useTranslation('screens');
  const navigate = useNavigate();
  const nameId = useId();
  const local = useMediaItem(mediaId, spaceId);
  const linked=useResearchPaper(mediaId,spaceId);
  const item=linked?{id:linked.id,name:linked.title}:local;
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
