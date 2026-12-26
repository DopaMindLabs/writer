import type { Meta, StoryObj } from '@storybook/react-vite';
import { DiffInline } from './DiffInline';

const oldText = 'The bell-keeper rang on the wrong morning.\nMira walked across the square.';
const newText =
  'The bell-keeper rang on the wrong morning.\nMira walked the long way around the square.';

const meta = {
  title: 'Overlays/DiffInline',
  component: DiffInline,
  decorators: [
    (Story) => (
      <div className="w-[560px]">
        <Story />
      </div>
    ),
  ],
  args: { oldText, newText },
} satisfies Meta<typeof DiffInline>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Changed: Story = {};

export const Identical: Story = { args: { newText: oldText } };
