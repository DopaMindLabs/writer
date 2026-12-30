import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { sampleDoc } from '@/shared/testing/fixtures/fixtures';
import type { InlineRename } from './Sidebar.types';
import { DocRenameField } from './DocRenameField';

const rename: InlineRename = {
  editing: true,
  draft: 'The bell-keeper',
  error: null,
  setDraft: fn(),
  beginEdit: fn(),
  commit: () => Promise.resolve(true),
  onKeyDown: fn(),
};

const meta = {
  title: 'Navigation/DocRenameField',
  component: DocRenameField,
  decorators: [
    (Story) => (
      <div className="w-56 bg-paper-2 px-3 py-2">
        <Story />
      </div>
    ),
  ],
  args: { doc: { ...sampleDoc, name: 'The bell-keeper' }, rename },
} satisfies Meta<typeof DocRenameField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = {};

export const Failed: Story = {
  args: { rename: { ...rename, draft: '', error: 'Give the document a name.' } },
};
