import type { WriterNotebook } from '@/db/schema';

export interface WriterNotebookLinkProps {
  readonly notebook: WriterNotebook;
  readonly pageCount: number;
  readonly active: boolean;
}
