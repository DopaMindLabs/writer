import '@/i18n';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { sampleFolders } from '@/test/notebookFolders';
import { Button } from '@/components/ui/Button';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from '@/components/ui/dropdown-menu';
import { FolderDestinations } from './FolderDestinations';

const meta = {
  title: 'Notebook/Folders/FolderDestinations',
  component: FolderDestinations,
  parameters: { a11y: { test: 'error' } },
  decorators: [(Story) => <div className="w-52 bg-paper-2 py-2"><Story /></div>],
  args: { folders: sampleFolders() },
  render: (args) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild><Button>Choose folder</Button></DropdownMenuTrigger>
      <DropdownMenuContent><FolderDestinations {...args} /></DropdownMenuContent>
    </DropdownMenu>
  ),
} satisfies Meta<typeof FolderDestinations>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Picker: Story = {};
export const Move: Story = { args: { move: true } };
