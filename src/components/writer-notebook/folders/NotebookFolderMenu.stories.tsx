import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { logic, bayes, sampleFolders } from '@/test/notebookFolders';
import { NotebookFolderMenu } from './NotebookFolderMenu';

const meta = {
  title: 'Notebook/Folders/NotebookFolderMenu',
  component: NotebookFolderMenu,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: { folders: sampleFolders(), folder: bayes },
} satisfies Meta<typeof NotebookFolderMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const FirstAtLimit: Story = { args: { folder: logic, folders: sampleFolders({ disableAdd: true }) } };
