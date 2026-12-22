import { test, expect } from './_helpers';
import {
  reseedAndGoHome,
  gotoFirstDoc,
  getFirstSpaceIdFromHome,
} from './_helpers';

test.use({ viewport: { width: 390, height: 844 } });

test('settings opens as a list from the more sheet, one page at a time', async ({
  page,
}) => {
  await reseedAndGoHome(page);
  await gotoFirstDoc(page);
  const docUrl = page.url();

  await page.getByTestId('mobile-tabs-more').click();
  await page
    .getByTestId('mobile-more-sheet')
    .getByRole('link', { name: 'Settings', exact: true })
    .click();
  const list = page.getByTestId('phone-nav-list');
  await expect(list).toBeVisible();

  await page.getByTestId('phone-nav-editor').click();
  await expect(page.getByTestId('setting-floating-toolbar')).toBeVisible();
  await expect(list).toBeHidden();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

  // Back steps out the way the person came in: page, list, document.
  await page.getByTestId('nav-shell-back').click();
  await expect(list).toBeVisible();
  await page.getByTestId('nav-shell-home').click();
  await expect(page).toHaveURL(docUrl);
});

test('the universal settings back button returns to the home page on mobile', async ({
  page,
}) => {
  await reseedAndGoHome(page);
  await page.goto('/#/settings');
  await page.waitForURL(/#\/settings/);

  // Opened directly there is nothing to go back to, so it leads home.
  const back = page.getByTestId('nav-shell-home');
  await expect(back).toHaveAccessibleName('Home');
  await back.click();

  await page.waitForURL(/#\/$/);
  await expect(
    page.getByRole('link', { name: /Continue writing/i }),
  ).toBeVisible();
});

test('the space settings back button returns to the space on mobile', async ({
  page,
}) => {
  await reseedAndGoHome(page);
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/settings`);
  await page.waitForURL(/#\/s\/[^/]+\/settings/);

  const back = page.getByTestId('nav-shell-home');
  await expect(back).toHaveAccessibleName(/^Open /);
  await back.click();

  // spaceWrite redirects to the first doc once Dexie loads; either way we have
  // left settings and are back inside the space.
  await page.waitForURL(new RegExp(`#/s/${spaceId}(/d/[^/?]+)?$`));
  expect(page.url()).toContain(`/s/${spaceId}`);
  expect(page.url()).not.toContain('/settings');
});
