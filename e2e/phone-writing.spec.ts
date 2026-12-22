import type { Page } from '@playwright/test';
import { test, expect, reseedAndGoHome, gotoFirstDoc } from './_helpers';

// Touch is what brings the format bar out, so these run as a phone, not a narrow window.
test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const BIB = `@book{lakoff1980,
  title = {Metaphors we live by},
  author = {Lakoff, George and Johnson, Mark},
  year = {1980}
}`;

const editor = (page: Page) => page.locator('[contenteditable="true"]');

const importCitation = async (page: Page, spaceId: string) => {
  await page.goto(`/#/s/${spaceId}/citations`);
  await page.locator('input[type="file"]').first().setInputFiles({
    name: 'refs.bib',
    mimeType: 'application/x-bibtex',
    buffer: Buffer.from(BIB),
  });
  await expect(page.getByRole('button', { name: 'View citation lakoff1980' })).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('the format bar takes the tabs\' place while writing', async ({ page }) => {
  await gotoFirstDoc(page);
  await expect(page.getByTestId('mobile-tabs-more')).toBeVisible();
  await editor(page).tap();
  await expect(page.getByTestId('phone-format-bar')).toBeVisible();
  await expect(page.getByTestId('mobile-tabs-more')).toBeHidden();

  await page.keyboard.type('The bell');
  await page.getByTestId('format-bar-styles').tap();
  await page.getByTestId('phone-style-row').getByText('Title').tap();
  await expect(editor(page).locator('h1')).toHaveText('The bell');

  await page.getByTestId('format-bar-hide').tap();
  await expect(page.getByTestId('phone-format-bar')).toHaveCount(0);
  await expect(page.getByTestId('mobile-tabs-more')).toBeVisible();
});

test('adds a citation from the format bar', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await importCitation(page, spaceId);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await editor(page).tap();
  await page.keyboard.type('We think in pictures.');
  await page.getByTestId('format-bar-cite').tap();
  await page.getByTestId('phone-cite-picker').getByText('Metaphors we live by').tap();
  await expect(editor(page)).toContainText('We think in pictures. (Lakoff and Johnson, 1980)');
});

test('copies a citation for the text from its details', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const { spaceId } = await gotoFirstDoc(page);
  await importCitation(page, spaceId);
  await page.getByRole('button', { name: 'View citation lakoff1980' }).tap();
  await page.getByRole('button', { name: 'Copy for your text' }).tap();
  await expect(page.getByRole('button', { name: 'Copied', exact: true })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('(Lakoff and Johnson, 1980)');
});
