import type { Meta, StoryObj } from '@storybook/react-vite';
import { SelectionStripNoteEditor } from '@dopamindlabs/writer-pdf/annotations';

const noop = (): void => undefined;

const meta = {
  tags: ['!autodocs'],
  title: 'Pdf/SelectionStripNoteEditor',
  component: SelectionStripNoteEditor,
  args: {
    colorSwatchClassName: 'bg-hl-yellow',
    eyebrow: 'P. 12 · Highlight + note',
    placeholder: 'Add a note…',
    cancelHint: 'Esc cancels',
    saveHint: '↵ Save',
    onSave: noop,
    onCancel: noop,
  },
  decorators: [
    (Story) => (
      <div className="w-80 rounded-sm border border-rule bg-paper shadow-md">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SelectionStripNoteEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};
export const Saving: Story = {
  args: { saving: true, saveHint: 'Saving…', cancelHint: '', initialValue: 'A prior note' },
};
export const WithExistingNote: Story = { args: { initialValue: 'a prior note' } };
export const MergedNotes: Story = { args: { initialValue: 'First note\n\nSecond note' } };
