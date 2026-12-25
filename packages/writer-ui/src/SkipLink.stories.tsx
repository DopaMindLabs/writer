import type { Meta, StoryObj } from '@storybook/react-vite';
import { SkipLink } from './SkipLink';
import { Eyebrow } from './Eyebrow';

const meta = {
  title: 'Atoms/SkipLink',
  component: SkipLink,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof SkipLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div className="p-6">
      <SkipLink />
      <Eyebrow>
        Press Tab to reveal the skip link.
      </Eyebrow>
      <main id="main-content" className="mt-4">
        Main content
      </main>
    </div>
  ),
};
