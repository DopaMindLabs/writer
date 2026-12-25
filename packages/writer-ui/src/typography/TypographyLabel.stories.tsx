import type { Meta, StoryObj } from '@storybook/react-vite';
import { TypographyLabel } from './TypographyLabel';

const meta = {
  title: 'Typography/Label',
  component: TypographyLabel,
  parameters: { layout: 'padded' },
  args: { children: 'Reading width' },
  argTypes: {
    asChild: { control: 'boolean' },
  },
} satisfies Meta<typeof TypographyLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const AsChild: Story = {
  render: () => (
    <TypographyLabel asChild>
      <h3>Rendered as a heading</h3>
    </TypographyLabel>
  ),
};
