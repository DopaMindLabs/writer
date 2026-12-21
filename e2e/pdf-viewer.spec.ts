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
// checks structure and semantics for the viewer surface.
const STRUCTURE_ONLY = { disableRules: ['color-contrast'] };

const gotoLibrary = async (page: Page): Promise<string> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/library`);
  await expect(page.getByTestId('media-library-screen')).toBeVisible();
  return spaceId;
};

const uploadAndOpen = async (page: Page, file: string): Promise<void> => {
  await page.getByTestId('media-upload-input').setInputFiles(file);
  await page
    .locator('[data-testid^="media-row-"][data-testid$="-open"]')
    .first()
    .click();
  await expect(page.getByTestId('pdf-viewer')).toBeVisible();
};

const pdfPage = (page: Page) => page.getByTestId('pdf-page').first();

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('opens a local file offline before the PDF worker has ever run', async ({ page, context }) => {
  await gotoLibrary(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  try {
    await page.reload();
    await uploadAndOpen(page, TINY_PDF);
    await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
    await page.reload();
    await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
  } finally {
    await context.setOffline(false);
  }
});

test('a zoomed-out book keeps the requested page and releases distant canvases', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1100 });
  await gotoLibrary(page);
  const book = await PDFDocument.create();
  for (let n = 1; n <= 24; n += 1) {
    book.addPage([612, 792]).drawText(`Chapter ${String(n)}`, { x: 50, y: 680 });
  }
  await page.getByTestId('media-upload-input').setInputFiles({
    name: 'book.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await book.save()),
  });
  await page.getByRole('button', { name: 'Open book.pdf' }).click();
  await expect(pdfPage(page)).toContainText('Chapter 1');
  await page.getByTestId('pdf-zoom-out').click();
  await page.getByTestId('pdf-zoom-out').click();
  await expect(page.getByTestId('pdf-zoom-reset')).toHaveText('50%');
  await page.getByTestId('pdf-thumbs-toggle').click();
  const last = page.getByRole('group', { name: 'Page 24 of 24' });
  await page.getByTestId('pdf-thumb-24').click();
  await expect(last).toContainText('Chapter 24');
  await expect(last).toBeInViewport();
  await expect(pdfPage(page).locator('canvas')).toHaveCount(0);
  await expect(page.getByTestId('pdf-thumb-24')).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('24 / 24');
  await page.getByTestId('pdf-scroll').press('ArrowLeft');
  await expect(page.getByTestId('pdf-thumb-23')).toHaveAttribute('aria-current', 'page');
  await page.getByTestId('pdf-thumb-pager-next').click();
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('24 / 24');
  await page.getByTestId('pdf-thumb-1').click();
  await expect(pdfPage(page)).toContainText('Chapter 1');
  await expect(last.locator('canvas')).toHaveCount(0);
});

test('interrupting a smooth jump hands page tracking back to the reader', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await gotoLibrary(page);
  const book = await PDFDocument.create();
  for (let n = 1; n <= 8; n += 1) {
    book.addPage([612, 792]).drawText(`Section ${String(n)}`, { x: 40, y: 680 });
  }
  await page.getByTestId('media-upload-input').setInputFiles({
    name: 'sections.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await book.save()),
  });
  await page.getByRole('button', { name: 'Open sections.pdf' }).click();
  await expect(pdfPage(page)).toContainText('Section 1');
  await page.getByTestId('pdf-thumbs-toggle').click();
  const scroll = page.getByTestId('pdf-scroll');
  const target = page.getByRole('group', { name: 'Page 3 of 8' });
  const top = await target.evaluate((el) => {
    if (!(el instanceof HTMLElement)) throw new Error('Expected a PDF page wrapper');
    return el.offsetTop;
  });
  await scroll.evaluate((el, stop) => {
    el.addEventListener('scroll', () => {
      el.scrollTo({ top: stop, behavior: 'instant' });
    }, { once: true });
  }, top);
  await page.getByTestId('pdf-thumb-8').click();
  await expect(target).toBeInViewport();
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('3 / 8');
  await page.getByTestId('pdf-thumb-pager-next').click();
  await expect(page.getByRole('group', { name: 'Page 4 of 8' })).toBeInViewport();
  await expect(page.getByTestId('pdf-thumb-pager')).toContainText('4 / 8');
});

test('files a readable source card, reopens its PDF and reports deletion', async ({ page }) => {
  const spaceId = await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);
  await page.getByTestId('pdf-rail-overflow').click();
  await page.getByRole('menuitem', { name: 'Add to BrainSpace' }).press('Enter');
  const canvas = page.getByTestId('brain-canvas-content');
  await expect(canvas.getByText('tiny.pdf')).toBeVisible();
  await canvas.getByRole('button', { name: 'Open linked PDF' }).press('Enter');
  await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
  await page.getByTestId('media-viewer-back').click();
  await page.locator('[data-testid^="media-row-"][data-testid$="-menu"]').first().click();
  await page.locator('[data-testid$="-menu-delete"]').click();
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(page.getByTestId('media-library-empty')).toBeVisible();
  await page.goto(`/#/s/${spaceId}/brain-space`);
  await expect(canvas.getByText('PDF unavailable')).toBeVisible();
  await expect(canvas.getByRole('button', { name: 'Open linked PDF' })).toHaveCount(0);
});

test('a PDF belongs to its space and a failed canvas drop can be retried', async ({ page }) => {
  const spaceId = await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);
  const mediaId = new URL(page.url()).hash.split('/')[4];
  await page.goto(`/#/s/${spaceId}/library/missing`);
  await expect(page.getByTestId('media-viewer-missing')).toBeVisible();
  await page.goto(`/#/s/${spaceId}/library/${mediaId}`);
  await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
  await page.goto(`/#/s/another-space/library/${mediaId}`);
  await expect(page.getByTestId('media-viewer-missing')).toBeVisible();
  await expect(page.getByTestId('pdf-viewer')).toHaveCount(0);
  await page.goto(`/#/s/${spaceId}/brain-space`);
  const canvas = page.getByTestId('brain-canvas');
  const drop = async (id: string) => {
    const dataTransfer = await page.evaluateHandle((value) => {
      const transfer = new DataTransfer();
      transfer.setData('application/x-lipsum-media-id', value);
      return transfer;
    }, id);
    await canvas.dispatchEvent('dragover', { dataTransfer });
    await canvas.dispatchEvent('drop', { dataTransfer, clientX: 440, clientY: 300 });
    await dataTransfer.dispose();
  };
  await drop('missing');
  const alert = canvas.getByRole('alert');
  await expect(alert).toContainText('Could not add this PDF');
  await expect(alert).toBeInViewport();
  await alert.getByRole('button', { name: 'Dismiss' }).click();
  await expect(alert).toHaveCount(0);
  await drop(mediaId);
  await expect(canvas.getByText('tiny.pdf')).toBeVisible();
  await expect(canvas.getByRole('button', { name: 'Open linked PDF' })).toHaveCount(1);
});

test('editing a mark near the end of a later page keeps the whole editor visible', async ({ page }) => {
  await gotoLibrary(page);
  const book = await PDFDocument.create();
  book.addPage([612, 792]);
  book.addPage([612, 792]).drawText('Edge', { x: 535, y: 58, size: 18 });
  await page.getByTestId('media-upload-input').setInputFiles({
    name: 'edge.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await book.save()),
  });
  await page.getByRole('button', { name: 'Open edge.pdf' }).click();
  const last = page.getByRole('group', { name: 'Page 2 of 2' });
  await expect(last).toContainText('Edge');
  await page.getByTestId('pdf-zoom-in').click();
  const text = last.getByText('Edge', { exact: true });
  await text.scrollIntoViewIfNeeded();
  await text.evaluate((el) => {
    const range = document.createRange();
    range.selectNodeContents(el);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);
    el.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
  });
  await page.getByTestId('strip-color-yellow').click();
  const mark = last.getByTestId('pdf-highlight-mark');
  await mark.focus();
  await mark.press('Shift+F10');
  await page.getByTestId('mark-edit-note').click();
  const editor = last.getByTestId('pdf-mark-note-editor');
  await expect(editor).toBeInViewport({ ratio: 1 });
  await expect(editor.getByRole('textbox')).toBeFocused();
  const pageBox = await last.boundingBox();
  const box = await editor.boundingBox();
  if (!box || !pageBox) throw new Error('Expected editor and page bounds');
  expect(box.x + box.width).toBeLessThanOrEqual(pageBox.x + pageBox.width + 1);
  expect(box.y + box.height).toBeLessThanOrEqual(pageBox.y + pageBox.height + 1);
  await editor.getByRole('textbox').press('Escape');
  await expect(editor).toHaveCount(0);
});

test('renders the tiny fixture to a canvas with a text layer', async ({ page }) => {
  await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);

  // One assertion proves four things at once: the worker loaded same-origin
  // (no CSP violation — the failOnCspViolation fixture would fail otherwise),
  // the bytes survived the copy discipline, pdf.js rendered a real canvas, and
  // the text layer holds the actual document text.
  await expect(pdfPage(page).locator('canvas')).toBeVisible();
  await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
});

test('text layer overlays the canvas as an invisible, selectable layer', async ({ page }) => {
  await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);
  await expect(pdfPage(page).locator('canvas')).toBeVisible();

  const textSpan = page.locator('.textLayer span').first();
  await expect(textSpan).toHaveText('Lorem ipsum highlights beautifully.');

  // react-pdf's layer stylesheet must load: without it the text-layer spans have
  // no positioning and render as opaque glyphs stacked below the canvas — nothing
  // is overlaid on the page to drag-select. A real headless drag over pdf.js
  // glyphs is unreliable (see pdf-annotation-strip's select helper), so guard the
  // geometry instead: the layer must sit exactly over the canvas and be
  // transparent, both of which fail when the CSS is missing.
  const canvasBox = await pdfPage(page).locator('canvas').boundingBox();
  const layerBox = await page.locator('.textLayer').boundingBox();
  if (!canvasBox || !layerBox) throw new Error('expected canvas and text layer to be laid out');

  const TOLERANCE = 2;
  expect(layerBox.y).toBeGreaterThanOrEqual(canvasBox.y - TOLERANCE);
  expect(layerBox.y + layerBox.height).toBeLessThanOrEqual(canvasBox.y + canvasBox.height + TOLERANCE);
  expect(layerBox.x).toBeGreaterThanOrEqual(canvasBox.x - TOLERANCE);
  expect(layerBox.x + layerBox.width).toBeLessThanOrEqual(canvasBox.x + canvasBox.width + TOLERANCE);

  const spanColor = await textSpan.evaluate((el) => getComputedStyle(el).color);
  expect(spanColor).toBe('rgba(0, 0, 0, 0)');

  // Writer's global selection colour must not paint duplicate PDF glyphs.
  const selected = await textSpan.evaluate((el) => {
    const selection = window.getSelection();
    selection?.selectAllChildren(el);
    const style = getComputedStyle(el, '::selection');
    return { text: selection?.toString(), colour: style.color, background: style.backgroundColor };
  });
  expect(selected.text).toBe('Lorem ipsum highlights beautifully.');
  expect(selected.colour).toBe('rgba(0, 0, 0, 0)');
  expect(selected.background).not.toBe('rgba(0, 0, 0, 0)');
});

test('zoom controls scale the page and reset', async ({ page }) => {
  await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);
  await expect(pdfPage(page).locator('canvas')).toBeVisible();

  const zoom = page.getByTestId('pdf-zoom');
  await expect(zoom).toBeVisible();
  await expect(page.getByTestId('pdf-zoom-reset')).toHaveText('100%');

  const widthNow = async (): Promise<number> =>
    (await pdfPage(page).locator('canvas').boundingBox())?.width ?? 0;
  const base = await widthNow();

  // Zoom in bumps the readout and grows the rendered canvas.
  await page.getByTestId('pdf-zoom-in').click();
  await expect(page.getByTestId('pdf-zoom-reset')).toHaveText('125%');
  await expect.poll(widthNow).toBeGreaterThan(base);

  // The readout resets zoom back to 100% and the base size.
  await page.getByTestId('pdf-zoom-reset').click();
  await expect(page.getByTestId('pdf-zoom-reset')).toHaveText('100%');
  await expect.poll(widthNow).toBe(base);

  // Zoom out drops below 100%.
  await page.getByTestId('pdf-zoom-out').click();
  await expect(page.getByTestId('pdf-zoom-reset')).toHaveText('75%');
  await expect.poll(widthNow).toBeLessThan(base);
});

test('navigates between pages of the two-page fixture', async ({ page }) => {
  await gotoLibrary(page);
  await uploadAndOpen(page, TWO_PAGE_PDF);

  // Continuous scroll: both pages are mounted; the pager tracks the scroll
  // position and next scrolls the second page in.
  await expect(page.getByTestId('pdf-pager')).toContainText('1 / 2');
  await expect(page.getByRole('group', { name: 'Page 1 of 2' })).toContainText(
    'Page one of the fixture.',
  );
  await expect(page.getByRole('group', { name: 'Page 2 of 2' })).toContainText(
    'Page two of the fixture.',
  );

  await page.getByTestId('pdf-pager-next').click();

  await expect(page.getByTestId('pdf-pager')).toContainText('2 / 2');
  await expect(page.getByRole('group', { name: 'Page 2 of 2' })).toBeInViewport();
});

test('Try again recovers after a transient local file read failure', async ({ page }) => {
  await gotoLibrary(page);
  await page.getByTestId('media-upload-input').setInputFiles(TINY_PDF);
  const open = page.getByRole('button', { name: 'Open tiny.pdf' });
  await expect(open).toBeVisible();
  await page.evaluate(() => {
    const read = Blob.prototype.arrayBuffer;
    // Marking the item as read can deliver a new Blob through the live query.
    // Keep reads failing until the retry click reaches the reader.
    Blob.prototype.arrayBuffer = function () {
      if (this.type !== 'application/pdf') return read.call(this);
      return Promise.reject(new DOMException('Temporary file error', 'NotReadableError'));
    };
    window.addEventListener('click', (event) => {
      if (event.target instanceof Element && event.target.closest('[data-testid="pdf-status-error"] button')) {
        Blob.prototype.arrayBuffer = read;
      }
    }, { capture: true });
  });
  await open.click();
  await expect(page.getByTestId('pdf-status-error')).toBeVisible();
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(pdfPage(page)).toContainText('Lorem ipsum highlights beautifully.');
});

test('recovers from a corrupt pdf with a retry', async ({ page }) => {
  const spaceId = await gotoLibrary(page);

  // Upload validation blocks corrupt files, so seed the row directly: a blob
  // that keeps the %PDF signature but is otherwise unparseable drives the
  // viewer's document-load error path.
  await page.evaluate(async (space) => {
    const bytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0, 1, 2, 3]);
    await (window as unknown as { db: { media: { put: (r: unknown) => Promise<unknown> } } }).db.media.put({
      id: 'corrupt-1',
      spaceId: space,
      name: 'broken.pdf',
      mime: 'application/pdf',
      size: bytes.byteLength,
      pageCount: 1,
      blob: new Blob([bytes], { type: 'application/pdf' }),
      createdAt: 1,
      updatedAt: 1,
    });
  }, spaceId);

  await page.goto(`/#/s/${spaceId}/library/corrupt-1`);

  const errorBanner = page.getByTestId('pdf-status-error');
  await expect(errorBanner).toBeVisible();

  // The thumbnail worker reads a separate copy of the same damaged file.
  const warning = page.waitForEvent('console', (msg) => msg.text() === 'Could not load PDF thumbnails');
  await page.getByTestId('pdf-thumbs-toggle').click();
  await warning;
  await page.getByTestId('pdf-thumbs-toggle').click();
  await expect(page.getByTestId('pdf-thumb-rail')).toHaveCount(0);

  // Retrying re-copies the retained bytes; the same corrupt data errors again.
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(errorBanner).toBeVisible();
});

test('viewer has no detectable a11y violations', async ({ page }) => {
  await gotoLibrary(page);
  await uploadAndOpen(page, TINY_PDF);
  await expect(pdfPage(page).locator('canvas')).toBeVisible();

  await expectNoA11yViolations(page, {
    context: 'pdf viewer',
    ...STRUCTURE_ONLY,
  });
});
