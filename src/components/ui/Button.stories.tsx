import type { Meta, StoryObj } from '@storybook/react-vite';
import { Eyebrow } from './Eyebrow';
import { Button, type ButtonKind, type ButtonSize } from './Button';

const meta = {
  title: 'Atoms/Button',
  component: Button,
  args: { children: 'Continue reading →' },
  argTypes: {
    kind: {
      control: 'inline-radio',
      options: ['primary', 'secondary', 'ghost', 'dangerous'],
    },
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { kind: 'primary', children: 'Save as my night queue' } };
export const Secondary: Story = { args: { kind: 'secondary', children: 'Peek inside' } };
export const Ghost: Story = { args: { kind: 'ghost', children: 'Continue reading →' } };
export const Dangerous: Story = { args: { kind: 'dangerous', children: 'Delete space…' } };

const kinds: ButtonKind[] = ['primary', 'secondary', 'ghost', 'dangerous'];
const sizes: ButtonSize[] = ['sm', 'md', 'lg'];

export const Matrix: Story = {
  render: () => (
    <table className="border-separate border-spacing-4">
      <thead>
        <tr>
          <th />
          {sizes.map((s) => (
            <Eyebrow key={s} asChild>
              <th>{s}</th>
            </Eyebrow>
          ))}
        </tr>
      </thead>
      <tbody>
        {kinds.map((k) => (
          <tr key={k}>
            <Eyebrow asChild>
              <th className="text-left">{k}</th>
            </Eyebrow>
            {sizes.map((s) => (
              <td key={s}>
                <Button kind={k} size={s}>
                  Follow
                </Button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  ),
};

export const Disabled: Story = {
  args: { kind: 'primary', disabled: true, children: 'Publish' },
};
