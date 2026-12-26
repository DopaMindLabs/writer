import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { sampleCitation } from '@/shared/testing/fixtures/fixtures';
import { CitationEditRow } from './CitationEditRow';

const meta = {
  title: 'Citations/CitationEditRow',
  component: CitationEditRow,
  parameters: { layout: 'padded' },
  args: {
    citation: {
      ...sampleCitation,
      key: 'smith2003',
      authors: 'Smith & Thelen',
      title: 'Development as a dynamic system',
      year: 2003,
    },
    xPad: 'px-4',
    onCancel: fn(),
    onSaved: fn(),
    onDelete: fn(),
    onError: fn(),
  },
} satisfies Meta<typeof CitationEditRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
