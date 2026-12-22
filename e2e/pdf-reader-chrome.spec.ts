import type { Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { test, expect } from './_helpers';
import {
  reseedAndGoHome,
  getFirstSpaceIdFromHome,
  expectNoA11yViolations,
} from './_helpers';

const TINY_PDF = 'e2e/fixtures/tiny.pdf';
const TWO_PAGE_PDF = 'e2e/fixtures/two-page.pdf';

// Chrome micro-meta (faint counts, version string) is intentionally low-contrast
// in the default theme; full contrast is asserted in the hc-* themes. This scan
// checks structure and semantics for the reader chrome.
const STRUCTURE_ONLY = { disableRules: ['color-contrast'] };

const pdfPage = (page: Page) => page.getByTestId('pdf-page');

const gotoLibrary = async (page: Page): Promise<string> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/library`);
  await expect(page.getByTestId('media-library-screen')).toBeVisible();
  return spaceId;
};

const openViewer = async (page: Page, file: string): Promise<void> => {
  await page.getByTestId('media-upload-input').setInputFiles(file);
  await page
    .locator('[data-testid^="media-row-"][data-testid$="-open"]')
    .first()
    .click();
  await expect(page.getByTestId('pdf-viewer')).toBeVisible();
  // Continuous scroll: every page mounts in one column, so scope to the first.
  await expect(pdfPage(page).first().locator('canvas')).toBeVisible();
};

/**
 * Selection helper (shared with pdf-annotation-strip): a real headless drag over
 * pdf.js's transparent text-layer glyphs does not select, so build a Range over
 * a page's first span and dispatch `pointerup` — the identical Selection-API path
 * the drag would drive. Find the text layer inside its numbered wrapper since
 * distant pages release their canvases and text layers.
 */
const select = async (page: Page, pageNumber = 1): Promise<void> => {
  await page.evaluate((n) => {
    const wrapper = document.querySelectorAll('[data-testid="pdf-page"]')[n - 1];
    const span = wrapper?.querySelector('.textLayer span');
    if (!span?.firstChild) throw new Error('no text-layer span to select');
    const range = document.createRange();
    range.selectNodeContents(span);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    span.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  }, pageNumber);
};

const makeHighlight = async (page: Page, color = 'yellow', pageNumber = 1): Promise<void> => {
  await select(page, pageNumber);
  await expect(page.getByTestId('pdf-selection-strip')).toBeVisible();
  await page.getByTestId(`strip-color-${color}`).click();
  await expect(page.getByTestId('pdf-highlight-mark')).toBeVisible();
  await expect(page.getByTestId('pdf-selection-strip')).toHaveCount(0);
};

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('reader shows no standing toolbar', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);

  // The standing toolbar was removed in PG.2; at rest only the quiet pager and
  // the glyph rail are chrome, and no selection strip is summoned.
  await expect(page.getByTestId('pdf-toolbar')).toHaveCount(0);
  await expect(page.getByTestId('pdf-selection-strip')).toHaveCount(0);
  await expect(page.getByTestId('pdf-pager')).toBeVisible();
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
});

test('the page readout meets the contrast target in each theme', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  const suffix = page.getByTestId('topbar-crumb-suffix');
  await expect(suffix).toBeVisible();
  await page.getByRole('button', { name: /LIpsum Writer/i }).first().click();
  for (const theme of ['light', 'dark', 'hc-light', 'hc-dark']) {
    await page.getByTestId(`quick-settings-theme-${theme}`).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const ratio = () => suffix.evaluate((el) => {
      const bar = el.closest('header');
      if (!bar) throw new Error('Missing reader header');
      const luminance = (rgb: string) => {
        const [r, g, b] = (rgb.match(/\d+/g) ?? []).map((channel) => {
          const v = Number(channel) / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const fg = luminance(getComputedStyle(el).color);
      const bg = luminance(getComputedStyle(bar).backgroundColor);
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    });
    await expect.poll(ratio, { message: theme }).toBeGreaterThanOrEqual(theme.startsWith('hc-') ? 7 : 4.5);
  }
});

test('a phone reads with a bar under the page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  await expect(page.getByTestId('phone-pdf-position')).toHaveText('1 of 2');
  await expect(page.getByTestId('pdf-pager')).toHaveCount(0);
  // The whole width of the page is in view, with nothing to scroll sideways.
  await expect.poll(async () => (await pdfPage(page).first().boundingBox())?.width).toBeLessThanOrEqual(320);

  await page.getByTestId('phone-pdf-pages').click();
  const second = page.getByTestId('pdf-thumb-2');
  await expect(second.getByAltText('')).toBeVisible();
  await second.click();
  await expect(page.getByTestId('phone-pdf-sheet')).toHaveCount(0);
  await expect(page.getByTestId('phone-pdf-position')).toHaveText('2 of 2');

  await page.getByTestId('phone-pdf-highlights').click();
  await expect(page.getByRole('dialog', { name: 'Highlights' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.getByTestId('phone-pdf-info').click();
  await expect(page.getByRole('dialog', { name: 'Info' })).toContainText('two-page.pdf');
  await page.keyboard.press('Escape');

  await page.getByTestId('media-viewer-back').click();
  await expect(page).toHaveURL(/\/library$/);
});

test('pager navigates and folds under the thumbnails', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);

  await expect(page.getByTestId('pdf-pager')).toContainText('1 / 2');
  await page.getByTestId('pdf-pager-next').click();
  await expect(page.getByTestId('pdf-pager')).toContainText('2 / 2');

  // Opening the thumbnail column takes over navigation: the centre pager hides
  // and the column's docked foot pager appears in its place.
  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-rail')).toBeVisible();
  await expect(page.getByTestId('pdf-pager')).toHaveCount(0);
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('2 / 2');
});

test('keyboard navigation in a narrow reader respects reduced motion and renders thumbnails', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  const reader = page.getByTestId('pdf-scroll');
  await reader.press('Shift+ArrowRight');
  await expect(page.getByTestId('pdf-pager')).toContainText('1 / 2');
  await reader.press('ArrowRight');
  await expect(page.getByTestId('pdf-pager')).toContainText('2 / 2');
  await expect(pdfPage(page).last()).toBeInViewport();
  await expect(page.getByTestId('pdf-thumbs-toggle')).toBeVisible();
  await expect(page.getByTestId('pdf-rail-toggle')).toBeVisible();
  await page.getByTestId('pdf-thumbs-toggle').press('Enter');
  const first = page.getByTestId('pdf-thumb-1');
  await expect(first.getByAltText('')).toBeVisible();
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-current', 'page');
  await expect(pdfPage(page).first()).toBeInViewport();
  await page.getByTestId('pdf-thumbs-toggle').press('Enter');
  await expect(page.getByTestId('pdf-thumb-rail')).toHaveCount(0);
});

test('one failed preview leaves subsequent thumbnails and navigation usable', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  // Simulate a browser failing to encode one preview canvas under memory pressure.
  await page.evaluate(() => {
    const encode = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function (...args) {
      if (this.isConnected) return encode.apply(this, args);
      HTMLCanvasElement.prototype.toDataURL = encode;
      throw new DOMException('Canvas unavailable', 'InvalidStateError');
    };
  });
  await page.getByTestId('pdf-thumbs-toggle').click();
  const second = page.getByTestId('pdf-thumb-2');
  await expect(second.getByAltText('')).toBeVisible();
  await expect(page.getByTestId('pdf-thumb-1').getByAltText('')).toHaveCount(0);
  await second.click();
  await expect(second).toHaveAttribute('aria-current', 'page');
  await page.getByTestId('pdf-thumbs-toggle').click();
  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-1').getByAltText('')).toBeVisible();
});

test('closing the preview column during a file read leaves it usable on reopening', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  // Keep the first read pending until the reader closes the column.
  await page.evaluate(() => {
    const read = Blob.prototype.arrayBuffer;
    Blob.prototype.arrayBuffer = async function () {
      Blob.prototype.arrayBuffer = read;
      await new Promise<void>((resolve) => {
        window.addEventListener('finish-test-read', () => { resolve(); }, { once: true });
        document.body.dataset.readingPreview = 'true';
      });
      return read.call(this);
    };
  });
  const toggle = page.getByTestId('pdf-thumbs-toggle');
  await toggle.click();
  await expect(page.locator('body')).toHaveAttribute('data-reading-preview', 'true');
  await toggle.click();
  await expect(page.getByTestId('pdf-thumb-rail')).toHaveCount(0);
  await page.evaluate(() => { window.dispatchEvent(new Event('finish-test-read')); });
  await toggle.click();
  await expect(page.getByTestId('pdf-thumb-1').getByAltText('')).toBeVisible();
});

test('rail glyph opens the highlights panel with a count', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TINY_PDF);
  await makeHighlight(page, 'green');

  // The count badge tracks the highlight total on the ¶ glyph.
  await expect(page.getByTestId('pdf-rail-highlights-count')).toHaveText('1');

  await page.getByTestId('pdf-rail-highlights').click();
  const panel = page.getByTestId('pdf-reader-panel');
  await expect(panel).toBeVisible();
  await expect(panel).toContainText('Highlights & notes');
  await expect(panel).toContainText('1');
});

test('panel row jumps to the page and focuses the mark', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);

  // Continuous scroll keeps every page selectable in place, so highlight a word on
  // page 2 without leaving the top, then scroll back to page 1. The mark stays
  // mounted (every page is in the column) — the reader is scrolled away from it.
  await makeHighlight(page, 'blue', 2);
  await page
    .getByTestId('pdf-scroll')
    .evaluate((el) => { el.scrollTop = 0; el.dispatchEvent(new Event('scroll')); });
  await expect(page.getByTestId('pdf-pager')).toContainText('1 / 2');
  await expect(page.getByTestId('pdf-highlight-mark')).not.toBeFocused();

  // Activating the row returns the reader to page 2 and focuses the mark.
  await page.getByTestId('pdf-rail-highlights').click();
  await page.getByTestId('annotation-row').click();
  await expect(page.getByTestId('pdf-pager')).toContainText('2 / 2');
  await expect(page.getByTestId('pdf-highlight-mark')).toBeFocused();
});

test('the highlights panel restores focus on a distant page after its canvas was released', async ({ page }) => {
  await gotoLibrary(page);
  const book = await PDFDocument.create();
  for (let n = 1; n <= 10; n += 1) {
    book.addPage([612, 792]).drawText(`Section ${String(n)}`, { x: 40, y: 680 });
  }
  await page.getByTestId('media-upload-input').setInputFiles({
    name: 'sections.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await book.save()),
  });
  await page.getByRole('button', { name: 'Open sections.pdf' }).click();
  await expect(pdfPage(page).first()).toContainText('Section 1');
  await makeHighlight(page);
  await page.getByTestId('pdf-scroll').evaluate((el) => { el.scrollTop = el.scrollHeight; });
  const mark = page.getByTestId('pdf-highlight-mark');
  await expect(mark).toHaveCount(0);
  await page.getByTestId('pdf-rail-highlights').click();
  await page.getByTestId('annotation-row').press('Enter');
  await expect(mark).toBeFocused();
  await expect(mark).toBeInViewport();
});

test('info panel lists the file facts', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);

  await page.getByTestId('pdf-rail-info').click();
  const info = page.getByTestId('pdf-info-panel');
  await expect(info).toBeVisible();
  await expect(info).toContainText('two-page.pdf');
  await expect(info).toContainText('Pages');
  await expect(info).toContainText('2');
  await expect(info).toContainText('Size');
  await expect(info).toContainText('Added');
});

test('side panel icon hides the rail and is remembered per document', async ({
  page,
}) => {
  const spaceId = await gotoLibrary(page);
  await page.getByTestId('media-upload-input').setInputFiles(TINY_PDF);
  await page.getByTestId('media-upload-input').setInputFiles(TWO_PAGE_PDF);
  const openButtons = page.locator(
    '[data-testid^="media-row-"][data-testid$="-open"]',
  );
  await expect(openButtons).toHaveCount(2);
  const ids = (
    await openButtons.evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-testid') ?? ''),
    )
  ).map((testId) => testId.replace('media-row-', '').replace('-open', ''));
  const [docA, docB] = ids;

  const openDoc = async (id: string): Promise<void> => {
    await page.goto(`/#/s/${spaceId}/library/${id}`);
    await expect(page.getByTestId('pdf-viewer')).toBeVisible();
  };

  // Hide the rail on doc A.
  await openDoc(docA);
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
  await page.getByTestId('pdf-rail-toggle').click();
  await expect(page.getByTestId('pdf-reader-rail')).toHaveCount(0);

  // Doc B keeps its own (default) visible rail.
  await openDoc(docB);
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();

  // Returning to doc A remembers the hidden rail, and a reload holds both.
  await openDoc(docA);
  await expect(page.getByTestId('pdf-reader-rail')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('pdf-reader-rail')).toHaveCount(0);
  await openDoc(docB);
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
});

test('thumbnails show ticks and navigate', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);
  await makeHighlight(page, 'pink');

  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-rail')).toBeVisible();

  // The highlighted page's thumbnail carries a colour tick.
  await expect(
    page.getByTestId('pdf-thumb-1').getByTestId('pdf-thumb-tick'),
  ).toHaveCount(1);

  // Clicking a thumbnail moves the reader to that page.
  await page.getByTestId('pdf-thumb-2').click();
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('2 / 2');
});

test('the shared topbar stays consistent; focus and panel toggles in it, back and thumbs on the toolbar', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TINY_PDF);

  // The shared topbar renders as on every other screen — mode tabs in place —
  // with the reader's focus and side-panel toggles in its right cluster (the
  // same slots the doc screens use). The panel toggle drives the reader rail.
  const topbar = page.getByTestId('topbar');
  await expect(topbar.locator('[data-tour="tour-topbar-modes"]')).toBeVisible();
  await expect(topbar.getByTestId('pdf-focus-toggle')).toBeVisible();
  await expect(topbar.getByTestId('pdf-rail-toggle')).toBeVisible();
  await expect(topbar.getByTestId('media-viewer-back')).toHaveCount(0);
  await expect(topbar.getByTestId('pdf-thumbs-toggle')).toHaveCount(0);

  // The panel toggle in the topbar folds the vertical glyph rail.
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
  await topbar.getByTestId('pdf-rail-toggle').click();
  await expect(page.getByTestId('pdf-reader-rail')).toHaveCount(0);
  await topbar.getByTestId('pdf-rail-toggle').click();
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();

  // The grey secondary toolbar beneath carries the back link and thumbnails.
  const toolbar = page.getByTestId('media-reader-toolbar');
  await expect(toolbar.getByTestId('media-viewer-back')).toBeVisible();
  await expect(toolbar.getByTestId('pdf-thumbs-toggle')).toBeVisible();
});

test('focus mode folds away the side chrome and is reversible', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TWO_PAGE_PDF);

  // Rail and thumbnails are available at rest.
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-rail')).toBeVisible();

  // Entering focus hides the reader rail and the thumbnail column; the toggles
  // that drive them fold away too, but the page keeps rendering.
  await page.getByTestId('pdf-focus-toggle').click();
  await expect(page.getByTestId('pdf-reader-rail')).toHaveCount(0);
  await expect(page.getByTestId('pdf-thumb-rail')).toHaveCount(0);
  await expect(page.getByTestId('pdf-thumbs-toggle')).toHaveCount(0);
  await expect(pdfPage(page).first().locator('canvas')).toBeVisible();

  // The focus toggle stays put and reverses back to the full chrome.
  await page.getByTestId('pdf-focus-toggle').click();
  await expect(page.getByTestId('pdf-reader-rail')).toBeVisible();
  await expect(page.getByTestId('pdf-thumbs-toggle')).toBeVisible();
});

test('the overflow menu opens the library', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TINY_PDF);

  await page.getByTestId('pdf-rail-overflow').click();
  await page.getByRole('menuitem', { name: 'Open library' }).click();
  await expect(page.getByTestId('media-library-screen')).toBeVisible();
});

test('reader chrome has no detectable a11y violations', async ({ page }) => {
  await gotoLibrary(page);
  await openViewer(page, TINY_PDF);
  await makeHighlight(page, 'yellow');

  // Open every piece of chrome at once: the rail, a side panel, and the thumbs.
  await page.getByTestId('pdf-rail-highlights').click();
  await expect(page.getByTestId('pdf-reader-panel')).toBeVisible();
  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-rail')).toBeVisible();

  await expectNoA11yViolations(page, {
    context: 'pdf reader chrome',
    ...STRUCTURE_ONLY,
  });
});
