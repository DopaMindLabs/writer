import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { BulkBar } from './BulkBar';

const meta = {
  title: 'Citations/BulkBar',
  component: BulkBar,
  parameters: { layout: 'padded' },
  args: { xPad: 'px-4', count: 1, onClear: fn(), onDelete: fn(), onSetType: fn() },
} satisfies Meta<typeof BulkBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const OneSelected: Story = {};

export const SeveralSelected: Story = { args: { count: 5 } };
