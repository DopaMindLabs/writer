import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DisclosureRow } from './DisclosureRow';

const Example = ({ count }: { count: number }) => {
  const [open, setOpen] = useState(count > 0);
  return (
    <div className="w-52 bg-paper-2 pr-3">
      <DisclosureRow label="Bayes nets" expanded={open} onToggle={() => { setOpen(!open); }}
        count={count} description={String(count) + ' pages'}>
        <div className="py-2 pl-7 text-xs text-ink-2">{count ? 'Lecture notes' : 'No pages yet'}</div>
      </DisclosureRow>
    </div>
  );
};

const meta = {
  title: 'Navigation/DisclosureRow', component: Example,
  parameters: { a11y: { test: 'error' } },
} satisfies Meta<typeof Example>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Expanded: Story = { args: { count: 4 } };
export const Empty: Story = { args: { count: 0 } };
