import type { Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { test, expect } from './_helpers';
import {
  reseedAndGoHome,
  getFirstSpaceIdFromHome,
  expectNoA11yViolations,
} from './_helpers';

const TINY_PDF = 'e2e/fixtures/tiny.pdf';
const CORRUPT_PDF = 'e2e/fixtures/corrupt.pdf';

// Match the established default-theme scan: chrome micro-meta (ink-4 counts,
// version string) is intentionally faint, so full contrast is asserted only in
// the hc-* themes. This scan checks structure and semantics for the surface.
const STRUCTURE_ONLY = { disableRules: ['color-contrast'] };

const rows = (page: Page) =>
  page.locator('[data-testid^="media-row-"][data-testid$="-open"]');

const gotoLibrary = async (page: Page): Promise<void> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/library`);
  await expect(page.getByTestId('media-library-screen')).toBeVisible();
};

const uploadPdf = async (page: Page, file: string): Promise<void> => {
  await page.getByTestId('media-upload-input').setInputFiles(file);
};

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('uploads a pdf and shows its row', async ({ page }) => {
  await gotoLibrary(page);
  await expect(page.getByTestId('media-library-empty')).toBeVisible();

  await uploadPdf(page, TINY_PDF);

  await expect(page.getByText('tiny.pdf')).toBeVisible();
  await expect(rows(page)).toHaveCount(1);
  await expect(page.getByTestId('media-library-empty')).toBeHidden();
});

test('a file with a false PDF extension does not prevent other uploads', async ({ page }) => {
  await gotoLibrary(page);
  await page.getByTestId('media-upload-input').setInputFiles([
    { name: 'first.pdf', mimeType: 'application/pdf', buffer: readFileSync(TINY_PDF) },
    { name: 'renamed.pdf', mimeType: 'application/pdf', buffer: Buffer.from('Plain text') },
    { name: 'last.pdf', mimeType: 'application/pdf', buffer: readFileSync('e2e/fixtures/two-page.pdf') },
  ]);
  await expect(page.getByTestId('media-upload-reject-banner')).toContainText('renamed.pdf');
  await expect(rows(page)).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Open first.pdf' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open last.pdf' })).toBeVisible();
});

test('rejects a corrupt pdf with a warning', async ({ page }) => {
  await gotoLibrary(page);

  await uploadPdf(page, CORRUPT_PDF);

  const banner = page.getByTestId('media-upload-reject-banner');
  await expect(banner).toBeVisible();
  await expect(banner).toContainText('corrupt.pdf');
  await expect(rows(page)).toHaveCount(0);
});

test('persists media across reload', async ({ page }) => {
  await gotoLibrary(page);
  await uploadPdf(page, TINY_PDF);
  await expect(page.getByText('tiny.pdf')).toBeVisible();

  await page.reload();

  await expect(page.getByText('tiny.pdf')).toBeVisible();
});

test('confirms removal of a local PDF and restores it from Recently removed', async ({ page }) => {
  await gotoLibrary(page);
  await uploadPdf(page, TINY_PDF);
  await expect(page.getByText('tiny.pdf')).toBeVisible();

  await page.locator('[data-testid^="media-row-"][data-testid$="-menu"]').first().click();
  await page.locator('[data-testid$="-menu-delete"]').click();
  await page.getByTestId('confirm-dialog-confirm').click();

  await expect(rows(page)).toHaveCount(0);
  await expect(page.getByTestId('media-library-empty')).toBeVisible();
  await page.getByText('Recently removed (1)').click();
  await page.getByRole('button',{name:'Put back'}).click();
  await expect(rows(page)).toHaveCount(1);
});

test('the row menu opens the reader', async ({ page }) => {
  await gotoLibrary(page);
  await uploadPdf(page, TINY_PDF);
  await expect(page.getByText('tiny.pdf')).toBeVisible();

  await page.locator('[data-testid^="media-row-"][data-testid$="-menu"]').first().click();
  await page.locator('[data-testid$="-menu-open"]').click();
  await expect(page.getByTestId('pdf-viewer')).toBeVisible();
});

test('media library has no detectable a11y violations', async ({ page }) => {
  await gotoLibrary(page);
  await expect(page.getByTestId('media-library-empty')).toBeVisible();
  await expectNoA11yViolations(page, {
    context: 'media library',
    ...STRUCTURE_ONLY,
  });
});
