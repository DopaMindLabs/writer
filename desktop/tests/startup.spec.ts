import { expect, test } from '@playwright/test';
import { completeTours, expectNoA11yViolations, readDocBody } from '../../e2e/_helpers';

const deviceSync = (process.env.WRITER_MAC_DEVICE_SYNC ?? '1') === '1';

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
  await expect(page.getByTestId('home-device-sync')).toHaveCount(deviceSync ? 1 : 0);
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

test('opening Home and settings creates no peer connection or camera request', async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem('peer-created', 'no');
    sessionStorage.setItem('camera-requested', 'no');
    window.RTCPeerConnection = class extends RTCPeerConnection {
      constructor(configuration?: RTCConfiguration) {
        super(configuration);
        sessionStorage.setItem('peer-created', 'yes');
      }
    };
    MediaDevices.prototype.getUserMedia = () => {
      sessionStorage.setItem('camera-requested', 'yes');
      return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
    };
  });
  const peer = () => page.evaluate(() => sessionStorage.getItem('peer-created'));
  const camera = () => page.evaluate(() => sessionStorage.getItem('camera-requested'));
  await page.goto('/?cloud-sync=on');
  await expect(page.getByTestId('home-start-new-space')).toBeVisible();
  expect(await peer()).toBe('no');
  expect(await camera()).toBe('no');
  const link = page.getByTestId('home-device-sync');
  if (!deviceSync) {
    await expect(link).toHaveCount(0);
    await page.goto('/#/settings?tab=deviceSync');
    await expect(page.getByTestId('setting-floating-toolbar')).toBeVisible();
    expect(await peer()).toBe('no');
    expect(await camera()).toBe('no');
    return;
  }
  await expect(link).toBeVisible();
  await link.click();
  const pair = page.getByTestId('pair-device-open');
  await expect(pair).toBeVisible();
  expect(await peer()).toBe('no');
  expect(await camera()).toBe('no');
  await pair.click();
  await page.getByTestId('pairing-start-scan').click();
  await expect.poll(peer).toBe('yes');
  expect(await camera()).toBe('no');
  await page.getByRole('button', { name: 'Use the camera' }).click();
  await expect(page.getByText(/Camera access was declined/)).toBeVisible();
  expect(await camera()).toBe('yes');
});

test('settings honour the build choice for device sync and ignore cloud sync links', async ({ page }) => {
  for (const tab of ['deviceSync', 'cloudSync']) {
    await page.goto('/#/settings?tab=' + tab);
    if (deviceSync && tab === 'deviceSync') {
      await expect(page.getByTestId('pair-device-open')).toBeVisible();
      continue;
    }
    await expect(page.getByTestId('setting-floating-toolbar')).toBeVisible();
    await expect(page.getByTestId('pair-device-open')).toHaveCount(0);
  }
  await page.goto('/#/settings?tab=export');
  await expect(page.getByTestId('settings-import-button')).toBeVisible();
  if (deviceSync) {
    await expect(page.getByRole('button', { name: 'Device sync', exact: true })).toBeVisible();
  } else {
    await expect(page.getByText('Device sync', { exact: true })).toHaveCount(0);
  }
  await expect(page.getByText('Cloud sync', { exact: true })).toHaveCount(0);
  // Export shares the mounted Data group with Device sync.
  await expect(page.getByTestId('pair-device-open')).toHaveCount(deviceSync ? 1 : 0);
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
