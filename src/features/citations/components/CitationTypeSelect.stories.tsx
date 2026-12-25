import type { Meta, StoryObj } from '@storybook/react-vite';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/app/i18n';
import { CitationTypeSelect } from './CitationTypeSelect';

const meta = {
  title: 'Citations/Type options',
  component: CitationTypeSelect,
  parameters: { a11y: { test: 'error' } },
  args: { label: 'Citation type' },
} satisfies Meta<typeof CitationTypeSelect>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Spanish: Story = {
  decorators: [
    (Story) => (
      <I18nextProvider i18n={i18n.cloneInstance({ lng: 'es' })}>
        <Story />
      </I18nextProvider>
    ),
  ],
};
