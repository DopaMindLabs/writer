import { test, expect } from './_helpers';
import { reseedAndGoHome, getFirstSpaceIdFromHome } from './_helpers';

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('mode tabs and focus toggle move between doc views', async ({ page }) => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}`);
  await page.waitForURL(/#\/s\/[^/]+\/d\/[^/]+/);

  const body = page.getByTestId('document-body').first();
  await expect(body).toBeEditable();
  await body.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.insertText('Last edit before switching.');
  await page.getByRole('link', { name: 'read', exact: true }).click();
  await page.waitForURL(/\/read/);
  await expect(body).toHaveAttribute('contenteditable', 'false');
  await expect(body).toContainText('Last edit before switching.');

  await page.getByRole('link', { name: 'split', exact: true }).click();
  await page.waitForURL(/\/split/);
  await expect(page.getByTestId('split-right-pane-select')).toBeVisible();
  await expect(body).toContainText('Last edit before switching.');

  await page.getByRole('link', { name: 'write', exact: true }).click();
  await page.waitForURL(/\/d\/[^/?#]+$/);
  await expect(body).toBeEditable();
  await expect(body).toContainText('Last edit before switching.');

  await body.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.insertText('Another edit before Focus.');
  await page.getByTestId('focus-toggle').click();
  await expect(page).toHaveURL(/focus=1/);
  await expect(body).toContainText('Another edit before Focus.');
  await page.getByTestId('focus-toggle').click();
  await expect(page).not.toHaveURL(/focus=1/);
  await page.reload();
  await expect(body).toContainText('Last edit before switching.');
  await expect(body).toContainText('Another edit before Focus.');
});
