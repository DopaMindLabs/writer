import type { Meta, StoryObj } from '@storybook/react-vite';
import { Navigate, Route, Routes } from 'react-router-dom';
import { db } from '@/db/db';
import { ROUTE_PATHS, RouteName, routes } from '@/lib/routes';
import { createWriterNotebookSdk } from '@/lib/writerNotebookIntegration';
import { sampleWriterNotebook } from '@/test/fixtures';
import { WriterNotebookScreen } from './WriterNotebook';
import '@/i18n';

const { spaceId, id } = sampleWriterNotebook;
const notebookUrl = routes.writerNotebook(spaceId, id);

const loadNotebooks = async () => {
  const folder = { id: 'notes', title: 'Notes' };
  await db.writerNotebooks.put({ ...sampleWriterNotebook, folders: [folder] });
  const sdk = createWriterNotebookSdk(spaceId);
  await sdk.addPaperPage(id, folder.id);
  await sdk.createNotebook('Sketches');
  return {};
};

const meta = {
  title: 'Notebook/Navigation',
  component: WriterNotebookScreen,
  parameters: { seed: 'basicSpace', dataRouter: true, layout: 'fullscreen' },
  loaders: [loadNotebooks],
} satisfies Meta<typeof WriterNotebookScreen>;

export default meta;
type Story = StoryObj<typeof meta>;

const notebookScreen = (url: string) => (
  <div className="h-[85vh] w-full max-w-[800px]">
    <Routes>
      <Route path="/" element={<Navigate to={url} replace />} />
      <Route path={ROUTE_PATHS[RouteName.WriterNotebook]} element={<WriterNotebookScreen />} />
    </Routes>
  </div>
);

export const PaperPage: Story = { render: () => notebookScreen(notebookUrl) };
export const EmptyPages: Story = { render: () => notebookScreen(`${notebookUrl}?folder=`) };
