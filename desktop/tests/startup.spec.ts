import { expect, test } from '@playwright/test';
import { completeTours, expectNoA11yViolations, readDocBody } from '../../e2e/_helpers';

test.beforeEach(async ({ page }) => {
  await completeTours(page);
});

test('the first launch and a saved draft require only the packaged files', async ({ page, browserName }) => {
  const unexpected = new Set<string>();
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === 'http://127.0.0.1:1420') return route.continue();
    unexpected.add(url.origin);
    await route.abort();
  });
  await page.goto('/?cloud-sync=on');
  await expect(page.getByTestId('home-start-new-space')).toBeVisible();
  await expect(page.getByTestId('home-device-sync')).toHaveCount(0);
  await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
  // With the default macOS settings, WebKit includes links in the tab order with Option-Tab.
  const macWebKit = browserName === 'webkit' && process.platform === 'darwin';
  await page.keyboard.press(macWebKit ? 'Alt+Tab' : 'Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.getByTestId('home-start-new-space').click();
  await page.getByTestId('templates-name-input').fill('A private space');
  await page.getByTestId('templates-submit').click();
  const body = page.getByTestId('document-body');
  await expect(body).toBeVisible();
  const docId = new URL(page.url()).hash.split('/d/')[1];
  const paragraph = 'The manuscript opens offline.';
  await body.click();
  await page.keyboard.type(paragraph);
  await expect.poll(() => readDocBody(page, docId)).toContain(paragraph);
  await page.reload();
  await expect(body).toContainText(paragraph);
  const workers = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  expect(workers).toBe(0);
  expect([...unexpected]).toEqual([]);
});

test('settings offer local imports and ignore remote sync links', async ({ page }) => {
  for (const tab of ['deviceSync', 'cloudSync']) {
    await page.goto('/#/settings?tab=' + tab);
    await expect(page.getByTestId('setting-floating-toolbar')).toBeVisible();
    await expect(page.getByTestId('pair-device-open')).toHaveCount(0);
  }
  await page.goto('/#/settings?tab=export');
  await expect(page.getByTestId('settings-import-button')).toBeVisible();
  await expect(page.getByText('Device sync', { exact: true })).toHaveCount(0);
  await expect(page.getByText('Cloud sync', { exact: true })).toHaveCount(0);
  await expect(page.getByTestId('pair-device-open')).toHaveCount(0);
});

test('the local Home screen works with the high-contrast preference', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('lorem-ui', JSON.stringify({ theme: 'hc-light' }));
  });
  await page.goto('/');
  await expect(page.getByTestId('home-start-new-space')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'hc-light');
  await expectNoA11yViolations(page, { context: 'desktop Home (hc-light)' });
});
