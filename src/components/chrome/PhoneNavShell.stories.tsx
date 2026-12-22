import type { Meta, StoryObj } from '@storybook/react-vite';
import { PhoneNavShell } from './PhoneNavShell';

const meta = {
  title: 'Chrome/PhoneNavShell',
  component: PhoneNavShell,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  args: {
    view: 'list',
    title: 'Settings',
    rootPath: '/settings',
    space: null,
    navLabel: 'Settings sections',
    onSelect: () => undefined,
    groups: [
      { label: 'Writing', tabs: [{ id: 'typography', label: 'Typography' }, { id: 'editor', label: 'Editor' }] },
      { label: 'Your work', tabs: [{ id: 'backups', label: 'Backups' }] },
    ],
    children: <p>One open section.</p>,
  },
} satisfies Meta<typeof PhoneNavShell>;

export default meta;
type Story = StoryObj<typeof meta>;

export const List: Story = {};
export const Page: Story = { args: { view: 'page' } };
