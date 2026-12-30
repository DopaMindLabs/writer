import type { LoremDB } from '@/core/database/LoremDB';
import { db } from '@/core/database/db';
import { newId } from '@/shared/utils/newId';
import { createNotebookSdk, type NotebookSdk } from 'writer-notebook/core';
import { createWriterNotebookStore } from './createWriterNotebookStore';
import { WRITER_NOTEBOOK_LIMITS } from './writerNotebookLimits';

export const createWriterNotebookSdk = (
  spaceId: string,
  database: LoremDB = db,
): NotebookSdk =>
  createNotebookSdk({
    store: createWriterNotebookStore(spaceId, database),
    ids: { next: newId },
    clock: { now: Date.now },
    limits: WRITER_NOTEBOOK_LIMITS,
  });
