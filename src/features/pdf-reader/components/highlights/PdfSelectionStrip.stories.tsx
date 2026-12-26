import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import type { PdfAnnotator } from '@/features/pdf-reader/hooks/usePdfAnnotator';
import { PdfSelectionStrip } from './PdfSelectionStrip';

const annotator: PdfAnnotator = {
  color: 'yellow',
  setColor: fn(),
  annotations: [],
  capture: null,
  handleCapture: fn(),
  clearCapture: fn(),
  apply: () => Promise.resolve(),
  remove: () => Promise.resolve(),
  recolor: () => Promise.resolve(),
  setNote: () => Promise.resolve(),
};

const capture = {
  page: 12,
  rects: [{ x: 0.1, y: 0.4, w: 0.6, h: 0.08 }],
  quote: 'A dynamic system is one whose state changes over time',
};

const SelectedPage = () => {
  const [page, setPage] = useState<HTMLElement | null>(null);
  return (
    <div ref={setPage} className="relative h-80 w-[520px] border border-rule bg-paper">
      <p className="absolute left-[10%] top-[40%] w-[60%] bg-hl-yellow font-serif text-[15px] text-ink">
        {capture.quote}
      </p>
      {page && <PdfSelectionStrip capture={capture} pageEl={page} annotator={annotator} />}
    </div>
  );
};

const meta = {
  tags: ['!autodocs'],
  title: 'Pdf/PdfSelectionStrip',
  component: SelectedPage,
} satisfies Meta<typeof SelectedPage>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
