import type { Meta, StoryObj } from '@storybook/react-vite';
import { fireEvent, fn, screen } from 'storybook/test';
import type { PdfAnnotation } from '@/core/database/schema';
import type { PdfAnnotator } from '@/features/pdf-reader/hooks/usePdfAnnotator';
import { PdfMarkContextMenu } from './PdfMarkContextMenu';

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

const mark: PdfAnnotation = {
  id: 'h1',
  mediaId: 'm1',
  spaceId: 's1',
  kind: 'highlight',
  page: 12,
  rects: [{ x: 0.1, y: 0.4, w: 0.6, h: 0.08 }],
  quote: 'A dynamic system is one whose state changes over time',
  color: 'yellow',
  author: 'me',
  createdAt: 1,
  updatedAt: 1,
};

const meta = {
  tags: ['!autodocs'],
  title: 'Pdf/PdfMarkContextMenu',
  component: PdfMarkContextMenu,
  args: {
    annotations: [mark],
    annotator,
    children: (
      <div
        data-testid="pdf-page"
        data-page-number={12}
        className="relative h-80 w-[520px] border border-rule bg-paper"
      >
        <p
          data-highlight-id={mark.id}
          className="absolute left-[10%] top-[40%] w-[60%] bg-hl-yellow font-serif text-[15px] text-ink"
        >
          {mark.quote}
        </p>
      </div>
    ),
  },
} satisfies Meta<typeof PdfMarkContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Open: Story = {
  play: async ({ canvas }) => {
    const highlight = canvas.getByText(mark.quote);
    const { left, bottom } = highlight.getBoundingClientRect();
    await fireEvent.contextMenu(highlight, { clientX: left + 24, clientY: bottom - 4 });
    await screen.findByRole('menu');
  },
};
