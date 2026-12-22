import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { sheetRow } from './SheetRow.recipe';

const Demo = ({ rows }: { rows: string[] }) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => { setOpen(true); }}>Open sheet</Button>
      <BottomSheet open={open} onOpenChange={setOpen} title="Sheet title">
        <ul>
          {rows.map((row) => (
            <li key={row}>
              <button type="button" className={sheetRow}>{row}</button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </>
  );
};

const meta = {
  title: 'Overlays/BottomSheet',
  component: BottomSheet,
  parameters: { layout: 'fullscreen', viewport: { defaultViewport: 'mobile1' } },
  args: { open: true, onOpenChange: () => undefined, title: 'Sheet title', children: null },
} satisfies Meta<typeof BottomSheet>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => <Demo rows={['Outline', 'Version history', 'Rename']} />,
};

export const Scrolling: Story = {
  render: () => <Demo rows={Array.from({ length: 30 }, (_, i) => `Row ${i + 1}`)} />,
};
