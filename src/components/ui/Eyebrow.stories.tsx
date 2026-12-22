import type { Meta, StoryObj } from '@storybook/react-vite';
import { Eyebrow } from './Eyebrow';

const meta = {
  title: 'Atoms/Eyebrow',
  component: Eyebrow,
  args: { children: 'Filed · serial fiction' },
  argTypes: {
    size: { control: 'inline-radio', options: [9, 10, 11] },
    tone: {
      control: 'inline-radio',
      options: ['ink', 'ink2', 'ink3', 'ink4', 'inherit'],
    },
  },
} satisfies Meta<typeof Eyebrow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: 9, children: 'Ch. 7 of 14' } };
export const Large: Story = { args: { size: 11, children: 'Editor · notes' } };
export const Ink2: Story = { args: { tone: 'ink2', children: 'Strong tone' } };
export const Ink4: Story = { args: { tone: 'ink4', children: 'Disabled text' } };
export const Ink: Story = { args: { tone: 'ink', children: 'Full strength' } };

/**
 * `inherit` names no colour, so the surrounding element owns it — for a label
 * whose colour expresses a parent state. Both rows below use the same tone;
 * only the parent differs.
 */
export const InheritsParentColour: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      <div className="text-ink">
        <Eyebrow tone="inherit">Active tab</Eyebrow>
      </div>
      <div className="text-ink-3">
        <Eyebrow tone="inherit">Inactive tab</Eyebrow>
      </div>
    </div>
  ),
};

export const AsChildHeaderCell: Story = {
  render: () => (
    <table className="border-collapse">
      <thead>
        <tr className="border-b border-rule">
          <Eyebrow asChild size={9}>
            <th className="py-2 pr-6 text-left font-normal">When</th>
          </Eyebrow>
          <Eyebrow asChild size={9}>
            <th className="py-2 text-left font-normal">Status</th>
          </Eyebrow>
        </tr>
      </thead>
    </table>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div className="grid grid-cols-3 gap-6">
      {([9, 10, 11] as const).map((s) =>
        (['ink', 'ink2', 'ink3', 'ink4'] as const).map((t) => (
          <Eyebrow key={`${String(s)}-${t}`} size={s} tone={t}>
            {s} · {t}
          </Eyebrow>
        )),
      )}
    </div>
  ),
};
