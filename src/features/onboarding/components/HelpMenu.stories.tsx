import type { Meta, StoryObj } from '@storybook/react-vite';
import { screen, userEvent } from 'storybook/test';
import { HelpMenu } from './HelpMenu';

const meta = {
  tags: ['!autodocs'],
  title: 'Help/HelpMenu',
  component: HelpMenu,
} satisfies Meta<typeof HelpMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};

export const Open: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Help & tours' }));
    await screen.findByRole('menu');
  },
};
