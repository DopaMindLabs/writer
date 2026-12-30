import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FloatingToolbar } from './FloatingToolbar';

const meta = {
  title: 'Surfaces/FloatingToolbar',
  component: FloatingToolbar,
  args: {
    block: 'paragraph',
    bold: false,
    italic: false,
    onHeading: fn(),
    onList: fn(),
    onQuote: fn(),
    onBold: fn(),
    onItalic: fn(),
    style: { position: 'static' },
  },
} satisfies Meta<typeof FloatingToolbar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Paragraph: Story = {};

export const BoldHeading: Story = { args: { block: 'h2', bold: true } };

export const BulletList: Story = { args: { block: 'bullet', italic: true } };
