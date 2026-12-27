import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { logic, sampleFolders } from '@/test/notebookFolders';
import { FolderNameField } from './FolderNameField';

const meta = {
  title: 'Notebook/Folders/FolderNameField',
  component: FolderNameField,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: { folders: sampleFolders({ draft: {} }) },
} satisfies Meta<typeof FolderNameField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Create: Story = {};
export const Rename: Story = { args: { folders: sampleFolders({ draft: { folder: logic } }) } };
