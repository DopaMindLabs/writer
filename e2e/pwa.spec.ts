import { test, expect } from './_helpers';
import { reseedAndGoHome } from './_helpers';

test('the page links a fetchable web app manifest', async ({ page }) => {
  await reseedAndGoHome(page);
  const link = page.locator('head link[rel="manifest"]');
  await expect(link).toHaveAttribute('href', /manifest\.webmanifest/);
  const href = await link.getAttribute('href');
  const response = await page.request.get(href ?? '');
  expect(response.status()).toBe(200);
  const manifest = (await response.json()) as {
    name: string;
    display: string;
    icons: {
      src: string;
      sizes: string;
      type: string;
      purpose?: string;
    }[];
  };
  expect(manifest.name).toBe('LIpsum Writer');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        src: 'icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      }),
      expect.objectContaining({
        src: 'icon-maskable.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'maskable',
      }),
      expect.objectContaining({
        src: 'icon-monochrome.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'monochrome',
      }),
    ]),
  );
});

test('the service worker activates and the app shell survives offline reloads', async ({
  page,
  context,
}) => {
  await reseedAndGoHome(page);
  await expect(page.getByRole('link', { name: /Continue writing/i })).toBeVisible();

  // `ready` resolves after activation, which the install (precache) phase
  // strictly precedes — once it settles the full shell is cached.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  await context.setOffline(true);
  await page.reload();
  // The shell and the writer's data (IndexedDB) are both served locally.
  await expect(page.getByRole('link', { name: /Continue writing/i })).toBeVisible();
  await context.setOffline(false);
});

test('the offline shell can render light italics and semibold editor text at the requested weights', async ({
  page, context,
}) => {
  await reseedAndGoHome(page);
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('link', { name: /Continue writing/i })).toBeVisible();
  const matches = await page.evaluate(async () => {
    const samples = [
      { font: 'Source Serif 4', style: 'italic', weight: 300 },
      { font: 'Source Serif 4', style: 'italic', weight: 600 },
      { font: 'Geist Mono', style: 'normal', weight: 600 },
      { font: 'Geist', style: 'normal', weight: 600 },
    ];
    return Promise.all(samples.map(async ({ font, style, weight }) => {
      const faces = await document.fonts.load(`${style} ${weight} 16px "${font}"`, 'Writer');
      const exact = faces.some((face) => {
        const [min, max = min] = face.weight.split(' ').map(Number);
        return face.style === style && min <= weight && weight <= max;
      });
      return exact ? null : `${font} ${style} ${weight}`;
    }));
  });
  await context.setOffline(false);
  expect(matches.filter(Boolean)).toEqual([]);
});

test('settings reports how durably the browser holds local data', async ({ page }) => {
  await reseedAndGoHome(page);
  await page.goto('/#/settings?tab=export');
  const row = page.getByTestId('settings-storage-protection');
  await expect(row).toBeVisible();
  await expect(row).toContainText(/storage protection/i);
  // Headless Chromium answers the persistence query either way; the row must
  // settle on a real state, never the loading placeholder.
  await expect(row.getByText(/protected|best effort|not supported/i)).toBeVisible();
});

test('the offline shell includes same-origin fonts and the QR decoder', async ({ page }) => {
  await reseedAndGoHome(page);
  const assets = await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const fonts = Array.from(document.styleSheets)
      .flatMap((sheet) => Array.from(sheet.cssRules))
      .filter((rule): rule is CSSFontFaceRule => rule instanceof CSSFontFaceRule)
      .map((rule) => rule.style.getPropertyValue('src'));
    const stores = await Promise.all((await caches.keys()).map((key) => caches.open(key)));
    const requests = (await Promise.all(stores.map((store) => store.keys()))).flat();
    return { fonts, paths: requests.map((request) => new URL(request.url).pathname) };
  });
  // The deployed font-src 'self' policy blocks even small inlined subsets.
  expect(assets.fonts.length).toBeGreaterThan(0);
  expect(assets.fonts.some((src) => src.includes('data:'))).toBe(false);
  expect(assets.paths.some((path) => path.endsWith('.woff2'))).toBe(true);
  expect(assets.paths.some((path) => path.endsWith('.wasm'))).toBe(true);
});
