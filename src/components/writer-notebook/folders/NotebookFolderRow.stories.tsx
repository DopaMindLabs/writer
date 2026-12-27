import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleFolders } from '@/test/notebookFolders';
import { NotebookFolderRow } from './NotebookFolderRow';

const meta = {
  title: 'Notebook/Folders/NotebookFolderRow',
  component: NotebookFolderRow,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: { folders: sampleFolders(), group: sampleFolders().active, children: <div className="pl-8 text-ink">Lecture notes</div> },
} satisfies Meta<typeof NotebookFolderRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {};
export const Closed: Story = { args: { group: sampleFolders().groups[0] } };
export const Empty: Story = { args: { group: sampleFolders().groups[2] } };
