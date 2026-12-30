import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Button } from '@dopamindlabs/writer-ui/Button';
import { useFileDownload } from '@/shared/utils/files/fileDownloadContext';
import { FileDownloadProvider } from './FileDownloadProvider';

const ExportButton = () => {
  const download = useFileDownload();
  return (
    <Button onClick={() => { void download(new Blob(['Draft']), 'draft.zip'); }}>
      Export
    </Button>
  );
};

const meta = {
  title: 'Chrome/FileDownloadProvider',
  component: FileDownloadProvider,
  parameters: { a11y: { test: 'error' } },
  args: { children: <ExportButton />, save: () => Promise.resolve(true) },
} satisfies Meta<typeof FileDownloadProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Saved: Story = {};
export const Cancelled: Story = { args: { save: () => Promise.resolve(false) } };
export const WriteFailed: Story = {
  args: { save: () => Promise.reject(new Error('Disk full')) },
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Export' }));
    const alert = await canvas.findByRole('alert');
    await expect(canvas.getByTestId('notice-dock')).toContainElement(alert);
  },
};
