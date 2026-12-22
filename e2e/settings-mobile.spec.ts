import type { Page } from '@playwright/test';
import { test, expect } from './_helpers';
import { reseedAndGoHome, getFirstSpaceIdFromHome } from './_helpers';

test.use({ viewport: { width: 390, height: 800 } });

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => {
    const doc = document.documentElement;
    return doc.scrollWidth - doc.clientWidth;
  });
  expect(overflow).toBeLessThanOrEqual(1);
}

test('universal settings screen renders without horizontal overflow on mobile', async ({ page }) => {
  await page.goto('/#/settings');
  await page.waitForLoadState('networkidle');

  await expect(page.getByTestId('phone-nav-editor')).toBeVisible();
  await expectNoHorizontalOverflow(page);

  const row = await page.getByTestId('phone-nav-editor').boundingBox();
  expect(row!.height).toBeGreaterThanOrEqual(44);
});

test('opening sections on mobile keeps content within viewport', async ({ page }) => {
  await page.goto('/#/settings');
  await page.waitForLoadState('networkidle');

  for (const tabName of ['Appearance', 'Profile', 'Editor']) {
    await page.getByTestId('phone-nav-list').getByRole('button', { name: tabName, exact: true }).click();
    await expect(page.getByTestId('nav-shell-back')).toBeVisible();
    await expectNoHorizontalOverflow(page);
    await page.getByTestId('nav-shell-back').click();
  }
});

test('Space settings screen renders without horizontal overflow on mobile', async ({ page }) => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/settings`);
  await page.waitForLoadState('networkidle');

  await expect(page.getByTestId('phone-nav-general')).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
