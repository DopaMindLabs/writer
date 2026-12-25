import type { Dispatch, SetStateAction } from 'react';
import type { EditDraft } from '@/features/citations/citations.types';

export interface CitationEditFieldsProps {
  draft: EditDraft;
  setDraft: Dispatch<SetStateAction<EditDraft>>;
  editTestId: string;
}
