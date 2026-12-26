import type { Meta, StoryObj } from '@storybook/react-vite';
import { ComingSoonBadge } from './ComingSoonBadge';

const meta = {
  title: 'Settings/ComingSoonBadge',
  component: ComingSoonBadge,
} satisfies Meta<typeof ComingSoonBadge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
