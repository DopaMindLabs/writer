import { test, expect, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { completeTours } from '../../e2e/_helpers';

const origin = 'https://writer.test';
const file = {
  key: 'ABCDEF23',
  itemType: 'attachment',
  contentType: 'application/pdf',
  filename: 'paper.pdf',
  title: 'Linked paper',
  version: 2,
};
const fixtures = new Map<string, unknown>([
  ['/keys/current', { userID: 42, access: { user: { library: true, notes: true, write: true, files: true } } }],
  ['items/' + file.key, { data: file }],
  ['deleted', { items: [] }],
  ['collections', []],
  ['items/top', [{ data: file }]],
]);
const mockZotero = async (page: Page) => {
  const context = page.context();
  let saved: Record<string, unknown> | undefined;
  const methods: string[] = [];
  await context.route('https://www.zotero.org/**', (r) => r.fulfill({ body: 'Mock authorisation' }));
  await page.route(origin + '/**', async (r) => {
    const url = new URL(r.request().url());
    if (url.pathname === '/api/zotero') {
      const input = r.request().postDataJSON() as { action: string };
      return r.fulfill({
        json:
          input.action === 'start'
            ? { url: 'https://www.zotero.org/oauth/authorize?oauth_token=test', ticket: 'test' }
            : { apiKey: 'mock' },
      });
    }
    const response = await page.request.get('http://127.0.0.1:1420' + url.pathname);
    return r.fulfill({ response });
  });
  const url = 'https://files.zotero.org/sample.pdf';
  await page.route(url, (r) =>
    r.fulfill({
      body: readFileSync('e2e/fixtures/tiny.pdf'),
      contentType: 'application/pdf',
      headers: { 'Access-Control-Allow-Origin': origin },
    }),
  );
  await page.route('https://api.zotero.org/**', async (r) => {
    const route = new URL(r.request().url()).pathname.replace('/users/42/', '');
    const method = r.request().method();
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Headers': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE',
      'Access-Control-Expose-Headers': 'Last-Modified-Version',
      'Last-Modified-Version': '8',
    };
    const reply = (json: unknown) => r.fulfill({ headers, json });
    if (method === 'OPTIONS') return r.fulfill({ status: 204, headers });
    if (method !== 'GET') methods.push(method);
    const predefined = fixtures.get(route);
    if (predefined) return reply(predefined);
    if (route === 'items/' + file.key + '/children') return reply(saved ? [{ data: saved }] : []);
    if (route === 'items/' + file.key + '/file/view/url') return r.fulfill({ headers, body: url });
    if (route === 'items' && method === 'POST') {
      const items = r.request().postDataJSON() as Record<string, unknown>[];
      saved = { ...items[0], version: 5 };
      return reply({ successful: { '0': { data: saved } }, failed: {} });
    }
    if (route === 'items') return reply({ [file.key]: 2 });
    return r.fulfill({ status: 400, headers });
  });
  return { methods, saved: () => saved };
};
const mediaCount = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number>((resolve, reject) => {
        const req = indexedDB.open('lipsum');
        req.onsuccess = () => {
          const rows = req.result.transaction('media').objectStore('media').count();
          rows.onsuccess = () => {
            resolve(rows.result);
            req.result.close();
          };
          rows.onerror = reject;
        };
        req.onerror = reject;
      }),
  );
test('a Writer highlight writes to Zotero while PDF bytes stay out of the space', async ({ page }) => {
  test.setTimeout(110000);
  await completeTours(page);
  const { methods, saved } = await mockZotero(page);
  const click = (name: string) => page.getByRole('button', { name, exact: true }).click();
  await page.goto(origin);
  await page.getByTestId('home-start-new-space').click();
  await page.getByTestId('templates-name-input').fill('Research');
  await page.getByTestId('templates-submit').click();
  await expect(page.getByTestId('document-body')).toBeVisible();
  const id = new URL(page.url()).hash.split('/')[2];
  await page.goto(origin + '/#/settings?tab=zotero');
  const popup = page.waitForEvent('popup');
  await click('Connect with Zotero');
  await (await popup).close();
  await page.getByLabel('Temporary code').fill('test');
  await click('Finish connecting');
  await expect(page.getByRole('button', { name: 'Disconnect', exact: true })).toBeVisible();
  const library = origin + '/#/s/' + id + '/library';
  await page.goto(library);
  await click('Zotero');
  await click('Link paper.pdf');
  await click('Linked paper');
  const viewer = page.getByTestId('pdf-viewer');
  await expect(viewer).toContainText('Lorem ipsum highlights beautifully.');
  await viewer
    .locator('.textLayer span')
    .first()
    .evaluate((span) => {
      const range = document.createRange();
      range.selectNodeContents(span);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
      span.dispatchEvent(new PointerEvent('pointerup', { bubbles: true }));
    });
  await expect(page.getByTestId('strip-color-green')).toBeVisible();
  await page.getByTestId('strip-color-green').click();
  await expect(page.getByTestId('pdf-highlight-mark')).toHaveCount(1);
  await expect.poll(() => saved()?.annotationType).toBe('highlight');
  expect(saved()?.parentItem).toBe(file.key);
  await page.goto(library);
  await click('Remove from this space');
  await click('Undo');
  await expect(page.getByRole('button', { name: 'Linked paper' })).toBeVisible();
  expect(await mediaCount(page)).toBe(0);
  expect(methods).toEqual(['POST']);
});
