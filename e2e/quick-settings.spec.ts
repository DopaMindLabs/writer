import { test, expect } from './_helpers';
import { reseedAndGoHome, gotoFirstDoc } from './_helpers';

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

const openQuickSettings = async (page: import('@playwright/test').Page): Promise<void> => {
  await page.getByRole('button', { name: /LIpsum Writer/i }).first().click();
  await expect(page.getByTestId('quick-settings-popover')).toBeVisible();
};

test('opens the quick settings popover from the rail trigger', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  await expect(page.getByText(/^quick settings$/i)).toBeVisible();
});

test('switches the theme to dark via a chip click', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  const popover = page.getByTestId('quick-settings-popover');
  await popover.getByRole('button', { name: /^dark$/i }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('toggling the focus switch adds and removes focus=1 from the URL', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  await page.getByRole('switch', { name: /focus mode/i }).click();
  await expect(page).toHaveURL(/focus=1/);
  await page.getByRole('button', { name: /LIpsum Writer/i }).first().click();
  await expect(page.getByTestId('quick-settings-popover')).toBeVisible();
  await page.getByRole('switch', { name: /focus mode/i }).click();
  await expect(page).not.toHaveURL(/focus=1/);
});

test('changes the reading width via an S chip click', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  const popover = page.getByTestId('quick-settings-popover');
  await popover.getByRole('button', { name: /^s$/i }).click();
  await expect(page.locator('[data-reading-width="s"]').first()).toBeVisible();
});

test('replays a completed writer tour and returns to quick settings with it checked', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  const tourItem = page.getByTestId('quick-settings-tour-writer');
  await expect(tourItem).toHaveAttribute('data-checked', 'true');
  await tourItem.click();
  await expect(page.getByTestId('quick-settings-popover')).toBeHidden();
  const tour = page.locator('.lipsum-tour-popover');
  await expect(tour).toContainText('The writing surface');
  await tour.getByRole('button', { name: /next/i }).click();
  await expect(tour).toContainText('Space title');
  await page.keyboard.press('Escape');
  await expect(tour).toBeHidden();
  await openQuickSettings(page);
  await expect(tourItem).toHaveAttribute('data-checked', 'true');
});

test('opens the Help Center from quick settings', async ({ page }) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  await page.getByTestId('quick-settings-help').click();
  await expect(page).toHaveURL(/#\/help$/);
  await expect(page.getByTestId('help-landing')).toBeVisible();
});

test('jumps to the Accessibility settings tab from quick settings', async ({
  page,
}) => {
  const { spaceId, docId } = await gotoFirstDoc(page);
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await openQuickSettings(page);
  await page.getByTestId('quick-settings-accessibility').click();
  await expect(page).toHaveURL(/#\/settings\?tab=accessibility/);
  await expect(
    page.getByRole('heading', { name: 'Accessibility', level: 1 }),
  ).toBeVisible();
});

test.describe('short viewport', () => {
  test.use({ viewport: { width: 1280, height: 480 } });

  test('keeps the bottom links reachable when the window is short', async ({
    page,
  }) => {
    const { spaceId, docId } = await gotoFirstDoc(page);
    await page.goto(`/#/s/${spaceId}/d/${docId}`);
    await openQuickSettings(page);
    // The popover scrolls within the available height; the last link at the
    // bottom stays clickable (Playwright auto-scrolls it into view).
    await page.getByTestId('quick-settings-about').click();
    await expect(page).toHaveURL(/#\/about$/);
  });
});
