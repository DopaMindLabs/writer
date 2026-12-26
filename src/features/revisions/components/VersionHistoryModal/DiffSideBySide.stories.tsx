import type { Meta, StoryObj } from '@storybook/react-vite';
import { DiffSideBySide } from './DiffSideBySide';

const oldText = 'The bell-keeper rang on the wrong morning.\nMira walked across the square.';
const newText =
  'The bell-keeper rang on the wrong morning.\nMira walked the long way around the square.';

const meta = {
  title: 'Overlays/DiffSideBySide',
  component: DiffSideBySide,
  decorators: [
    (Story) => (
      <div className="w-[560px]">
        <Story />
      </div>
    ),
  ],
  args: { oldText, newText },
} satisfies Meta<typeof DiffSideBySide>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Changed: Story = {};

export const Identical: Story = { args: { newText: oldText } };
