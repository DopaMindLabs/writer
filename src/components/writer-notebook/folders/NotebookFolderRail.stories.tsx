import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { bayes, sampleFolders } from '@/test/notebookFolders';
import { NotebookPageThumbnail } from '@/components/writer-notebook/NotebookPageThumbnail';
import { NotebookFolderRail } from './NotebookFolderRail';

const meta = {
  title: 'Notebook/Folders/NotebookFolderRail',
  component: NotebookFolderRail,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: {
    folders: sampleFolders(), selectedPageId: 'p3',
    thumbnails: ({ pages }) => <div className="flex gap-2 p-2 pl-[34px]">
      {pages.map((page, index) => <NotebookPageThumbnail key={page.id} ink={page.kind === 'ink' ? page : undefined}
        pageNumber={index + 1} selected={page.id === 'p3'} onSelect={() => {}} />)}
    </div>,
  },
} satisfies Meta<typeof NotebookFolderRail>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Groups: Story = {};
export const NewFolder: Story = { args: { folders: sampleFolders({ draft: {} }) } };
export const ConfirmDeletion: Story = { args: { folders: sampleFolders({ removing: bayes }) } };
