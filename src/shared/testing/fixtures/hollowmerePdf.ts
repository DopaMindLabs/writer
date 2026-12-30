import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { PdfRect } from '@/core/database/schema';

const PAGE = { width: 612, height: 792 };
const MARGIN = 72;
const FOOTER = 'Dynamic systems theory';

interface PdfLine {
  readonly text: string;
  readonly top: number;
  readonly size: number;
}

const OPENING_PAGE: readonly PdfLine[] = [
  { text: 'Trajectories of change', top: 72, size: 20 },
  { text: 'A dynamic system is one whose state changes over time', top: 130, size: 16 },
  { text: 'according to a fixed rule. The behaviour of interest is', top: 156, size: 16 },
  { text: 'therefore not a static configuration but a trajectory.', top: 182, size: 16 },
  { text: 'Two features distinguish the trajectory view. First, initial', top: 234, size: 16 },
  { text: 'conditions matter: nearby starting points may diverge', top: 260, size: 16 },
  { text: 'without limit. Second, the rule itself may depend on history,', top: 286, size: 16 },
  { text: 'so the past shapes the response of the present.', top: 312, size: 16 },
];

const LATER_PAGES = ['Initial conditions', 'Rules that remember', 'The whole embodied system'];

export interface HollowmerePdf {
  readonly blob: Blob;
  /** Where `text` sits on the opening page, as fractions of the page. */
  readonly rectOf: (text: string) => PdfRect;
}

interface PageContent {
  readonly lines: readonly PdfLine[];
  readonly pageNumber: number;
}

const drawPage = (page: PDFPage, font: PDFFont, { lines, pageNumber }: PageContent) => {
  const color = rgb(0, 0, 0);
  for (const { text, top, size } of lines) {
    page.drawText(text, { x: MARGIN, y: PAGE.height - top - size, size, font, color });
  }
  page.drawText(FOOTER, { x: MARGIN, y: MARGIN / 2, size: 10, font, color });
  page.drawText(String(pageNumber), { x: PAGE.width - MARGIN, y: MARGIN / 2, size: 10, font, color });
};

const measure = (font: PDFFont, text: string): PdfRect => {
  const line = OPENING_PAGE.find((candidate) => candidate.text.includes(text));
  if (!line) throw new Error(`hollowmerePdf: "${text}" is not on the opening page`);
  const before = line.text.slice(0, line.text.indexOf(text));
  return {
    x: (MARGIN + font.widthOfTextAtSize(before, line.size)) / PAGE.width,
    y: (line.top + line.size * 0.15) / PAGE.height,
    w: font.widthOfTextAtSize(text, line.size) / PAGE.width,
    h: (line.size * 1.15) / PAGE.height,
  };
};

export const buildHollowmerePdf = async (): Promise<HollowmerePdf> => {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.TimesRoman);
  drawPage(pdf.addPage([PAGE.width, PAGE.height]), font, { lines: OPENING_PAGE, pageNumber: 1 });
  LATER_PAGES.forEach((text, index) => {
    drawPage(pdf.addPage([PAGE.width, PAGE.height]), font, {
      lines: [{ text, top: MARGIN, size: 20 }],
      pageNumber: index + 2,
    });
  });
  const bytes = await pdf.save();
  return {
    blob: new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }),
    rectOf: (text) => measure(font, text),
  };
};

export const HOLLOWMERE_PDF_PAGES = LATER_PAGES.length + 1;
