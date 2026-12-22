import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from './Button';
import { EmptyScreen } from './EmptyScreen';

const meta: Meta<typeof EmptyScreen> = { component: EmptyScreen };
export default meta;
type Story = StoryObj<typeof EmptyScreen>;

export const EmptySpace: Story = {
  args: {
    title: 'Nothing written here yet',
    body: 'Start a document. You can name it whenever you like.',
    children: <Button className="w-full">New document</Button>,
  },
};
