import { test, expect, reseedAndGoHome, gotoFirstDoc } from './_helpers';

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

test('opens the doc inspector from the document menu', async ({ page }) => {
  await gotoFirstDoc(page);

  await page.getByTestId('topbar-doc-menu').click();
  const sheet = page.getByTestId('mobile-doc-menu');
  await expect(sheet).toBeVisible();

  await sheet.getByTestId('doc-menu-info').click();
  await expect(sheet).toBeHidden();

  const drawer = page.getByTestId('mobile-inspector-drawer');
  await expect(drawer).toBeVisible();
  await expect(drawer.getByTestId('doc-inspector')).toBeVisible();

  // Escape dismisses the drawer.
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});
