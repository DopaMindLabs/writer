import type { Meta, StoryObj } from '@storybook/react-vite';
import { CanvasEmptyState } from './CanvasEmptyState';

const meta = {
  title: 'Surfaces/CanvasEmptyState',
  component: CanvasEmptyState,
  decorators: [
    (Story) => (
      <div className="relative h-64 w-[420px] border border-rule bg-paper">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CanvasEmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
