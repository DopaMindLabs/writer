import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { AddDocInput } from './AddDocInput';

const meta = {
  title: 'Navigation/AddDocInput',
  component: AddDocInput,
  decorators: [
    (Story) => (
      <div className="w-56 bg-paper-2 py-2">
        <Story />
      </div>
    ),
  ],
  args: { sectionId: 'sec1', value: '', onChange: fn(), onKeyDown: fn(), onBlur: fn() },
} satisfies Meta<typeof AddDocInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const Typing: Story = { args: { value: 'Chapter 03' } };
