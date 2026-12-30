import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/app/i18n';
import { sampleDoc } from '@/shared/testing/fixtures/fixtures';
import { SplitRightHeader } from './SplitRightHeader';

const meta = {
  title: 'Split/Right pane picker',
  component: SplitRightHeader,
  parameters: { a11y: { test: 'error' } },
  args: { candidates: [sampleDoc], withParam: sampleDoc.id, onPickRight: fn() },
  decorators: [
    (Story) => (
      <div className="flex items-center gap-2">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SplitRightHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Document: Story = {};

export const NoDocuments: Story = {
  args: { candidates: [], withParam: null },
};

export const SpanishLibrary: Story = {
  args: { withParam: 'media:example' },
  decorators: [
    (Story) => (
      <I18nextProvider i18n={i18n.cloneInstance({ lng: 'es' })}>
        <Story />
      </I18nextProvider>
    ),
  ],
};
