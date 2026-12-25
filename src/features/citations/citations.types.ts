import type { Citation } from '@/db/schema';

type RowMode = 'view' | 'edit';

export type OpenRowState = { id: string; mode: RowMode } | null;

export interface EditDraft {
  key: string;
  authors: string;
  title: string;
  year: string;
  type: Citation['type'];
}
