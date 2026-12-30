import { useTranslation } from 'react-i18next';
import { useImageLabels } from '@/features/brain-space/components/useImageLabels';
import { useMemo, useState } from 'react';
import { MAX_NOTE_IMAGES } from '@/features/brain-space/data/note-attachments';
import { addNoteImages } from '@/features/brain-space/services/note-attachments';
import type { Note, NoteAttachment } from '@/core/database/schema';
import { ImageLightbox, type LightboxImage } from '@dopamindlabs/writer-ui/ImageLightbox';
import { InlineBanner } from '@dopamindlabs/writer-ui/InlineBanner';
import { AttachmentsHeader } from './AttachmentsHeader';
import { AttachmentsGrid } from './AttachmentsGrid';
import { AttachmentsUpload } from './AttachmentsUpload';

interface AttachmentsSectionProps {
  note: Note;
  attachments: NoteAttachment[];
}

export const AttachmentsSection = ({ note, attachments }: AttachmentsSectionProps) => {
  const { t } = useTranslation('common');
  const { preview } = useImageLabels();
  const [rejected, setRejected] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const atLimit = attachments.length >= MAX_NOTE_IMAGES;

  const lightboxImages = useMemo<LightboxImage[]>(
    () => attachments.map((a) => ({ blob: a.blob, name: a.name })),
    [attachments],
  );

  const handlePick = async (files: File[]) => {
    const result = await addNoteImages(note, files);
    setRejected(result.rejected);
  };

  return (
    <section className="mb-6" data-testid="brain-detail-drawer-attachments">
      <AttachmentsHeader count={attachments.length} />
      {rejected.length > 0 && (
        <InlineBanner
          kind="warning"
          dismissible
          dismissLabel={t('dismiss')}
          onDismiss={() => { setRejected([]); }}
          className="mb-2"
          data-testid="brain-detail-drawer-attachments-reject-banner"
        >
          {rejected.join('; ')}
        </InlineBanner>
      )}
      <AttachmentsGrid attachments={attachments} onOpenImage={setLightboxIndex} />
      <AttachmentsUpload
        atLimit={atLimit}
        onPick={(files) => { void handlePick(files); }}
      />
      <ImageLightbox
        {...preview}
        images={lightboxImages}
        index={lightboxIndex ?? 0}
        open={lightboxIndex !== null}
        onOpenChange={(o) => { if (!o) setLightboxIndex(null); }}
        onIndexChange={setLightboxIndex}
      />
    </section>
  );
};
