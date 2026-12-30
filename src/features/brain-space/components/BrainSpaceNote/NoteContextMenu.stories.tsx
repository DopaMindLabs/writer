import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { NoteContextMenu } from './NoteContextMenu';

const meta = {
  tags: ['!autodocs'],
  title: 'Surfaces/NoteContextMenu',
  component: NoteContextMenu,
  parameters: { layout: 'fullscreen' },
  args: { x: 48, y: 48, onDelete: fn(), onClose: fn() },
} satisfies Meta<typeof NoteContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
