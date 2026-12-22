import type { Meta, StoryObj } from '@storybook/react-vite';
import { PdfReaderFocusToggle } from './PdfReaderFocusToggle';

const meta = {
  tags: ['!autodocs'],
  title: 'Pdf/PdfReaderFocusToggle',
  component: PdfReaderFocusToggle,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof PdfReaderFocusToggle>;

export default meta;
type Story = StoryObj<typeof meta>;

export const EnterFocus: Story = {
  parameters: { route: '/s/s1/library/m1' },
};

export const ExitFocus: Story = {
  parameters: { route: '/s/s1/library/m1?focus=1' },
};
