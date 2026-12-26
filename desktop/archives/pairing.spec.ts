import { expect, test, type Page } from '@playwright/test';
import { completeTours } from '../../e2e/_helpers';
import { exchangeCodes, openPairing } from '../../e2e/_pairing';
import { desktop, web } from './origins';
import bundle from '../tauri.conf.json' with { type: 'json' };
import { copyReply, scanFirstCode } from './cameraScan';

const sync = { timeout: 30_000 };

const newDraft = async (page: Page, text: string): Promise<string> => {
  await page.goto('/#/new');
  await page.getByTestId('templates-name-input').fill(text);
  await page.getByTestId('templates-submit').click();
  await page.waitForURL(/#\/s\/[^/]+\/d\/[^/]+/);
  const path = '/' + new URL(page.url()).hash;
  const body = page.getByTestId('document-body');
  await expect(body).toBeVisible();
  await expect(body).not.toHaveJSProperty('childElementCount', 0);
  await body.click();
  await page.keyboard.type(text);
  await expect(body).toContainText(text);
  return path;
};

// Documents are encrypted after pairing. Check presence by key, then read the
// writing through Writer's own editor, including after a cold start.
const hasDraft = (page: Page, path: string): Promise<boolean> => page.evaluate(
  (id) => new Promise<boolean>((resolve, reject) => {
    const open = indexedDB.open('lipsum');
    open.onerror = () => { reject(new Error('Cannot open test library')); };
    open.onsuccess = () => {
      const db = open.result;
      const request = db.transaction('docs').objectStore('docs').getKey(id);
      request.onsuccess = () => { resolve(request.result !== undefined); };
      request.onerror = () => { reject(new Error('Cannot read draft')); };
      db.close();
    };
  }), path.split('/d/')[1],
);

const expectDraft = async (page: Page, path: string, text: string): Promise<void> => {
  await expect.poll(() => hasDraft(page, path), sync).toBe(true);
  await page.goto(path);
  await expect(page.getByTestId('document-body')).toContainText(text, sync);
};

// Use the browser's synthetic camera through the same explicit gesture as Safari.
// After stopping it, the text fallback carries the codes between the two screens.
const startScanner = async (page: Page): Promise<void> => {
  await page.context().grantPermissions(['camera']);
  await page.getByTestId('pairing-start-scan').click();
  await page.getByRole('button', { name: 'Use the camera' }).click();
  await expect(page.getByTestId('qr-scan-camera')).toBeVisible();
  await page.getByRole('button', { name: 'Stop the camera' }).click();
  await expect(page.getByTestId('qr-scan-camera')).toBeHidden();
};

const confirm = async (first: Page, second: Page): Promise<void> => {
  await first.getByTestId('pairing-verification-confirm').click();
  await expect(first.getByTestId('pair-device-waiting')).toBeVisible();
  await second.getByTestId('pairing-verification-confirm').click();
  for (const device of [first, second]) {
    await expect(device.getByTestId('pair-device-complete')).toBeVisible(sync);
    await expect(device.getByRole('timer')).toHaveCount(0);
    await device.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(device.getByTestId('device-link-connected')).toBeVisible(sync);
  }
};

const reconnect = async (device: Page): Promise<void> => {
  await device.goto('/#/settings?tab=deviceSync');
  const buttons = device.locator('[data-testid^="trusted-device-reconnect-"]');
  await expect(buttons).toHaveCount(1);
  await buttons.click();
  await expect(device.getByTestId('pairing-start-step')).toBeVisible();
};

const useDesktopPolicy = async (mac: Page) => {
  await mac.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': bundle.app.security.csp },
    });
  });
};

for (const camera of ['phone', 'Mac']) {
  test(`the ${camera} scans the first code when the other camera is denied`, async ({ browser, browserName }) => {
    const mac = await browser.newPage({ baseURL: desktop.origin, deviceScaleFactor: 2 });
    const phone = await browser.newPage({
      baseURL: web.origin, viewport: { width: 375, height: 667 },
      deviceScaleFactor: 2, isMobile: true, hasTouch: true,
    });
    const [showing, reading] = camera === 'phone' ? [mac, phone] : [phone, mac];
    try {
      await useDesktopPolicy(mac);
      await Promise.all([completeTours(mac), completeTours(phone)]);
      await showing.addInitScript(() => {
        MediaDevices.prototype.getUserMedia = () =>
          Promise.reject(new DOMException('Camera denied', 'NotAllowedError'));
      });
      const draft = await newDraft(showing, 'Before scanning');
      await Promise.all([openPairing(showing), openPairing(reading)]);
      await scanFirstCode(showing, reading, browserName === 'webkit');
      const reply = await copyReply(reading);
      await showing.getByRole('button', { name: 'Scan or paste the reply' }).click();
      await showing.getByRole('button', { name: 'Use the camera' }).click();
      await expect(showing.getByText(/Camera access was declined/)).toBeVisible();
      const paste = showing.getByLabel('Or paste the code text');
      await paste.fill(reply);
      await paste.press('Enter');
      await reading.getByTestId('pairing-reply-shown').click();
      const digits = showing.getByTestId('pairing-verification-code');
      await expect(digits).toBeVisible(sync);
      const code = await digits.innerText();
      const other = await reading.getByTestId('pairing-verification-code').innerText();
      expect(/^\d{6}$/.test(code) && code === other).toBe(true);
      expect(await hasDraft(reading, draft)).toBe(false);
      await confirm(showing, reading);
      await expectDraft(reading, draft, 'Before scanning');
      await expectDraft(showing, draft, 'Before scanning');
      for (const [from, to, suffix] of [[phone, mac, 'Phone'], [mac, phone, 'Mac']] as const) {
        await from.getByTestId('document-body').click();
        await from.keyboard.press('End');
        await from.keyboard.type(' ' + suffix);
        await expect(to.getByTestId('document-body')).toContainText(suffix, sync);
      }
    } finally {
      await Promise.all([mac.close(), phone.close()]);
    }
  });
}

test('a suspended scanner releases its camera on expiry and can start again', async ({ browser }) => {
  const phone = await browser.newPage({
    baseURL: web.origin, viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true,
  });
  try {
    await completeTours(phone);
    await openPairing(phone);
    await expect(phone.getByRole('timer')).toBeVisible(sync);
    const stream = await phone.evaluateHandle(() => {
      const canvas = document.createElement('canvas');
      const capture = canvas.captureStream(10);
      MediaDevices.prototype.getUserMedia = () => Promise.resolve(capture);
      return capture;
    });
    await phone.requestGC();
    await phone.getByTestId('pairing-start-scan').click();
    await phone.getByRole('button', { name: 'Use the camera' }).click();
    await expect(phone.getByTestId('qr-scan-camera')).toBeVisible();
    expect(await stream.evaluate((capture) => capture.active)).toBe(true);

    await phone.clock.setFixedTime(new Date(Date.now() + 6 * 60_000));
    await phone.evaluate(() => { window.dispatchEvent(new Event('pageshow')); });
    await expect(phone.getByTestId('pair-device-expired')).toBeVisible();
    await expect.poll(() => stream.evaluate((capture) => capture.active)).toBe(false);
    await expect(phone.getByRole('timer')).toHaveCount(0);
    await expect(phone.getByRole('button', { name: 'Try again' })).toBeFocused();
    await phone.keyboard.press('Enter');
    await expect(phone.getByTestId('pairing-start-show')).toBeFocused();
    await expect(phone.getByRole('timer')).toBeVisible(sync);
    await expect(phone.getByTestId('qr-scan-camera')).toHaveCount(0);
  } finally {
    await phone.close();
  }
});

test('a phone-sized web client and the peer-only desktop exchange drafts and reconnect', async ({ browser, browserName }) => {
  test.setTimeout(150_000);
  const mac = await browser.newPage({ baseURL: desktop.origin });
  const phone = await browser.newPage({
    baseURL: web.origin, viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true,
  });
  try {
    await useDesktopPolicy(mac);
    await Promise.all([completeTours(mac), completeTours(phone)]);
    const before = await newDraft(mac, 'Before pairing');
    const scanner = browserName === 'webkit' ? startScanner : undefined;
    await Promise.all([openPairing(mac), openPairing(phone)]);
    await exchangeCodes(mac, phone, scanner);
    const dialog = phone.getByTestId('pair-device-dialog');
    await expect(dialog).toBeInViewport({ ratio: 1 });
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await confirm(mac, phone);
    await expectDraft(phone, before, 'Before pairing');

    const live = await newDraft(phone, 'From phone');
    await expectDraft(mac, live, 'From phone');
    await Promise.all([mac.reload(), phone.reload()]);
    const missed = await newDraft(mac, 'While apart');
    expect(await hasDraft(phone, missed)).toBe(false);
    await Promise.all([reconnect(mac), reconnect(phone)]);
    await exchangeCodes(phone, mac, scanner);
    await confirm(phone, mac);
    await expectDraft(phone, missed, 'While apart');
    await phone.reload();
    await expect(phone.getByTestId('document-body')).toContainText('While apart');
    await phone.goto('/#/settings?tab=deviceSync');
    await expect(phone.getByTestId('device-link-idle')).toHaveCount(1);
  } finally {
    await Promise.all([mac.close(), phone.close()]);
  }
});
