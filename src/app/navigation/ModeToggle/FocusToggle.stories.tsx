import type { Meta, StoryObj } from '@storybook/react-vite';
import { FocusToggle } from './FocusToggle';

const meta = {
  title: 'Navigation/FocusToggle',
  component: FocusToggle,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof FocusToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Enter: Story = {
  args: { mode: 'write', spaceId: 's1', docId: 'd1' },
};

export const Exit: Story = {
  args: { mode: 'focus', spaceId: 's1', docId: 'd1' },
};
