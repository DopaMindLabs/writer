import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Slider, type SliderProps } from './Slider';

type ExampleProps = Pick<SliderProps, 'min' | 'max' | 'step' | 'value'>;

const Example = ({ value: initial, ...limits }: ExampleProps) => {
  const [value, setValue] = useState(initial);
  return (
    <div className="w-[min(400px,90vw)] bg-paper p-4">
      <Slider {...limits} label="Width" value={value} onChange={setValue}
        readout={String(value) + ' px'} valueText={String(value) + (value === 1 ? ' pixel' : ' pixels')} />
    </div>
  );
};

const meta = {
  title: 'Forms/Slider',
  component: Example,
  parameters: { a11y: { test: 'error' } },
} satisfies Meta<typeof Example>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Highlighter: Story = { args: { min: 8, max: 36, step: 1, value: 22 } };
export const Fine: Story = { args: { min: 1, max: 4, step: 0.1, value: 1 } };
export const Broad: Story = { args: { min: 1.5, max: 5, step: 0.1, value: 5 } };
