import { test, expect, reseedAndGoHome, gotoFirstDoc } from './_helpers';

test.use({ viewport: { width: 390, height: 844 } });

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('goes back to the last document in one tap', async ({ page }) => {
  await page.getByTestId('phone-home-continue').click();
  await expect(page).toHaveURL(/\/d\//);
  await expect(page.locator('[contenteditable="true"]')).toBeVisible();
});

test('opens a space, settings and help from Home', async ({ page }) => {
  await page.locator('[data-testid^="phone-home-space-"]').first().click();
  await expect(page).toHaveURL(/\/s\/[^/]+\/d\//);
  await page.goto('/#/');
  await page.getByTestId('phone-home-settings').click();
  await expect(page.getByTestId('phone-nav-list')).toBeVisible();
  await page.goto('/#/');
  await page.getByTestId('phone-home-help').click();
  await expect(page.getByTestId('help-search')).toBeVisible();
});

test('switches space from the heading of the menu', async ({ page }) => {
  await gotoFirstDoc(page);
  await page.getByTestId('topbar-open-nav').click();
  await page.getByTestId('space-switcher').click();
  const sheet = page.getByTestId('space-switcher-sheet');
  await expect(sheet.locator('[aria-current="true"]')).toBeVisible();
  await sheet.getByRole('link', { name: 'New space' }).click();
  await expect(page.getByTestId('templates-screen')).toBeVisible();
});

test('a broken link leads back to writing', async ({ page }) => {
  await gotoFirstDoc(page);
  await page.goto('/#/this-route-does-not-exist');
  await page.getByRole('link', { name: 'Back to writing' }).click();
  await expect(page.locator('[contenteditable="true"]')).toBeVisible();
});

test('adds a Brain space note and reads it in the column', async ({ page }) => {
  const { spaceId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/brain-space`);
  await page.getByTestId('brain-add').click();
  await page.getByTestId('brain-add-sheet').getByRole('button', { name: /question/i }).click();
  await page.getByRole('textbox', { name: 'Note title' }).fill('What rings the bell?');
  await page.getByRole('button', { name: 'Close drawer' }).click();
  await expect(page.getByTestId('brain-column')).toContainText('What rings the bell?');
});
