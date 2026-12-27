import type { Meta, StoryObj } from '@storybook/react-vite';
import { ModeTabs } from './ModeTabs';

const meta = {
  title: 'Navigation/ModeTabs',
  component: ModeTabs,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof ModeTabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Write: Story = {
  args: { mode: 'write', spaceId: 's1', docId: 'd1' },
};

export const Read: Story = {
  args: { mode: 'read', spaceId: 's1', docId: 'd1' },
};

export const Split: Story = {
  args: { mode: 'split', spaceId: 's1', docId: 'd1' },
};

export const Dump: Story = {
  args: { mode: 'dump', spaceId: 's1', docId: null },
};

export const NoActiveDoc: Story = {
  args: { mode: 'dump', spaceId: 's1', docId: null },
};
