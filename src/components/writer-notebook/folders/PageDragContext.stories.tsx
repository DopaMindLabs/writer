import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleFolders } from '@/test/notebookFolders';
import { NotebookFolderRow } from './NotebookFolderRow';
import { NotebookPageThumbnail } from '@/components/writer-notebook/NotebookPageThumbnail';
import { PageDragContext } from './PageDragContext';

const meta = {
  title: 'Notebook/Folders/PageDragContext',
  component: PageDragContext,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: {
    folders: sampleFolders({ picked: ['p2', 'p3'] }),
    children: <>
      <NotebookFolderRow folders={sampleFolders()} group={sampleFolders().groups[0]}>{null}</NotebookFolderRow>
      <div className="flex gap-2 pl-[34px]">
        <NotebookPageThumbnail dragId="p2" pageNumber={1} selected picked onSelect={() => {}} />
        <NotebookPageThumbnail dragId="p3" pageNumber={2} selected={false} picked onSelect={() => {}} />
      </div>
    </>,
  },
} satisfies Meta<typeof PageDragContext>;
export default meta;
type Story = StoryObj<typeof meta>;

export const SelectedPages: Story = {};
