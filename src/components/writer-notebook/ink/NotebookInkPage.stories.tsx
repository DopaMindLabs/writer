import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { db } from '@/db/db';
import { createWriterNotebookSdk } from '@/lib/writerNotebookIntegration';
import { useWriterNotebookAssets } from '@/hooks/useWriterNotebookPages';
import type { WriterInkPage } from '@/lib/writerNotebookIntegration/inkStore';
import { NotebookInkPage } from './NotebookInkPage';
import '@/i18n';

const loadPage = async () => {
  const sdk = createWriterNotebookSdk('s1');
  const book = await sdk.createNotebook('Lecture notes');
  const { id } = await sdk.addPaperPage(book.id);
  const page = await db.writerNotebookPages.get(id);
  if (page?.kind !== 'ink') throw new Error('Missing story page');
  return { page };
};

const Drawing = ({ page }: { page: WriterInkPage }) => {
  const [tools, setTools] = useState<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<HTMLDivElement | null>(null);
  const assets = useWriterNotebookAssets(page.spaceId, page.notebookId);
  return (
    <div className="flex h-[75vh] w-[85vw] flex-col border border-rule">
      <div ref={setStatus} className="flex justify-end p-2" />
      <div ref={setTools} className="flex flex-wrap items-center gap-3 border-y border-rule p-2" />
      {assets && <NotebookInkPage page={page} assets={assets} toolSlot={tools} statusSlot={status} />}
    </div>
  );
};

export default {
  title: 'Notebook/Paper pages/Notebook page',
  parameters: { seed: 'basicSpace', dataRouter: true, a11y: { test: 'error' } },
  loaders: [loadPage],
} satisfies Meta;

export const Blank: StoryObj = {
  render: (_, { loaded }) => <Drawing page={loaded.page as WriterInkPage} />,
};
