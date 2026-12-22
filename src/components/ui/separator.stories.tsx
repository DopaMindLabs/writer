import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from './separator';
import { Eyebrow } from './Eyebrow';

const meta = {
  title: 'Atoms/Separator',
  component: Separator,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Horizontal: Story = {
  render: () => (
    <div className="w-80">
      <Eyebrow className="pb-2">
        Above
      </Eyebrow>
      <Separator />
      <Eyebrow className="pt-2">
        Below
      </Eyebrow>
    </div>
  ),
};

export const HorizontalLight: Story = {
  render: () => (
    <div className="w-80 bg-paper-2 p-4">
      <Eyebrow className="pb-2">
        Above (on tint ground)
      </Eyebrow>
      <Separator light />
      <Eyebrow className="pt-2">
        Below
      </Eyebrow>
    </div>
  ),
};

export const Vertical: Story = {
  render: () => (
    <div className="flex h-16 items-center gap-4">
      <span>left</span>
      <Separator orientation="vertical" />
      <span>right</span>
    </div>
  ),
};

export const VerticalLight: Story = {
  render: () => (
    <div className="flex h-16 items-center gap-4 bg-paper-2 p-4">
      <span>left</span>
      <Separator orientation="vertical" light />
      <span>right</span>
    </div>
  ),
};

export const Matrix: Story = {
  render: () => (
    <div className="grid w-96 grid-cols-2 gap-6">
      <div>
        <Eyebrow className="pb-2">
          Default
        </Eyebrow>
        <Separator />
      </div>
      <div>
        <Eyebrow className="pb-2">
          Light
        </Eyebrow>
        <Separator light />
      </div>
    </div>
  ),
};
