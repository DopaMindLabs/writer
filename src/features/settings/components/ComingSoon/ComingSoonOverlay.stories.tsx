import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComingSoonOverlay } from './ComingSoonOverlay';

const meta = {
  title: 'Settings/ComingSoonOverlay',
  component: ComingSoonOverlay,
  decorators: [
    (Story) => (
      <div className="w-[420px]">
        <Story />
      </div>
    ),
  ],
  args: {
    tooltipText: 'Coming soon',
    children: <p className="p-8 font-serif">Settings that are planned but not ready to use.</p>,
  },
} satisfies Meta<typeof ComingSoonOverlay>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
