import type { MediaItem } from '@/core/database/schema';
import { PDF_MIME } from '@/features/media-library/data/media';

export const samplePdf: MediaItem = {
  id: 'm1',
  spaceId: 's1',
  name: 'Paper.pdf',
  mime: PDF_MIME,
  size: 4,
  pageCount: 1,
  blob: new Blob(['%PDF'], { type: PDF_MIME }),
  createdAt: 1,
  updatedAt: 1,
};
