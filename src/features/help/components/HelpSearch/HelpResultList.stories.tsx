import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { HelpResultList } from './HelpResultList';

const meta = {
  title: 'Help/HelpResultList',
  component: HelpResultList,
  decorators: [
    (Story) => (
      <div className="w-[560px]">
        <Story />
      </div>
    ),
  ],
  args: {
    results: [
      {
        slug: 'getting-started',
        title: 'Getting started',
        category: 'getting-started',
        excerpt: 'Your work lives in spaces, and every change saves automatically.',
        score: 2,
      },
      {
        slug: 'writing-and-editing',
        title: 'Writing & editing',
        category: 'writing',
        excerpt: 'Headings, lists and quotes, with the toolbar or with markdown.',
        score: 1,
      },
    ],
    onNavigate: fn(),
  },
} satisfies Meta<typeof HelpResultList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
