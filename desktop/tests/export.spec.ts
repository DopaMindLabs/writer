import { expect, test as base, type Page } from '@playwright/test';
import { completeTours, expectNoA11yViolations, readDocBody } from '../../e2e/_helpers';

// WebKit cannot put Blobs in private IndexedDB. Give each test a new, empty
// persistent profile so the snapshot uses the same storage as the installed app.
const test = base.extend({
  page: async ({ playwright, browserName, baseURL }, run) => {
    const context = await playwright[browserName].launchPersistentContext('', { baseURL });
    try {
      await run(await context.newPage());
    } finally {
      await context.close();
    }
  },
});

const request = (page: Page) => page.evaluate(() => sessionStorage.getItem('export-request'));
const failure = (page: Page) => page.getByRole('alert').filter({ hasText: 'Could not save the export' });

test.beforeEach(async ({ page }) => {
  await completeTours(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'isTauri', { value: true });
    const invoke = (command: string, data: Uint8Array, options: { headers: Record<string, string> }) => {
      const file = decodeURIComponent(options.headers['x-writer-filename']);
      const signature = Array.from(data.subarray(0, 4));
      const bib = file.endsWith('.bib') ? new TextDecoder().decode(data) : undefined;
      const key = 'export-request';
      const previous = sessionStorage.getItem(key);
      sessionStorage.setItem(key, JSON.stringify({ command, file, signature, bib }));
      if (previous) return Promise.reject(new Error('test disk full'));
      return Promise.resolve(!!bib);
    };
    Object.defineProperty(window, '__TAURI_INTERNALS__', { value: { invoke } });
  });

  await page.goto('/');
  await page.getByTestId('home-start-new-space').click();
  await page.getByTestId('templates-name-input').fill('Café / notes');
  await page.getByTestId('templates-submit').click();
  await expect(page.getByTestId('document-body')).toBeVisible();
});

test('cancelling Save keeps the draft and snapshot, and a failed retry is visible', async ({ page }) => {
  const [space, doc] = new URL(page.url()).hash.slice(4).split('/d/');
  const text = 'A draft I intend to keep';
  await page.getByTestId('document-body').click();
  await page.keyboard.type(text);
  await expect.poll(() => readDocBody(page, doc)).toContain(text);
  await page.goto('/#/s/' + space + '/settings?tab=backups');
  await page.getByTestId('space-settings-backups-snapshot').click();
  const history = page.getByTestId('backups-history');
  await expect(history).toBeVisible();
  await expect.poll(() => request(page)).toContain('"command":"save_export"');
  expect(await request(page)).toMatch(/"file":"[^"]+\.zip"/);
  expect(await request(page)).toContain('"signature":[80,75,3,4]');
  await expect(failure(page)).toHaveCount(0);
  await history.getByTestId(/^backup-row-.+-download$/).first().press('Enter');
  const error = failure(page);
  await expect(error).toBeVisible();
  await expectNoA11yViolations(page, { context: 'desktop export error' });
  const dock = page.getByTestId('notice-dock');
  await expect(dock.getByRole('alert')).toBeVisible();
  await history.getByTestId(/^backup-row-.+-restore$/).first().click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(() => dock.evaluate((element) => {
    const { left, top, width, height } = element.getBoundingClientRect();
    const target = document.elementFromPoint(left + width / 2, top + height / 2);
    return target !== null && !element.contains(target);
  })).toBe(true);
  await page.getByTestId('restore-backup-dialog-cancel').click();
  await page.goto('/#/s/' + space + '/citations');
  await expect(page.getByTestId('citations-pane')).toBeVisible();
  await expect(error).toBeVisible();
  await error.getByRole('button', { name: 'Dismiss' }).press('Enter');
  await expect(error).toHaveCount(0);
  await expect(dock).toHaveCount(0);
  await page.goto('/#/s/' + space + '/settings?tab=backups');
  await expect(history).toBeVisible();
  await page.reload();
  await expect(history).toBeVisible();
  await expect.poll(() => readDocBody(page, doc)).toContain(text);
});

test('BibTeX keeps Unicode text and suggests a plain filename', async ({ page }) => {
  const space = new URL(page.url()).hash.split('/')[2];
  await page.goto('/#/s/' + space + '/citations');
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByTestId('citations-manual-add-input').fill(
    '@article{trial, author={Writer}, title={Résumé}, year={2026}}',
  );
  await page.getByTestId('citations-manual-add-submit').click();
  await expect(page.getByTestId('citations-manual-add')).toBeHidden();
  await page.getByTestId('citations-export').press('Enter');
  await expect.poll(() => request(page)).toContain('"file":"Café - notes-citations.bib"');
  expect(await request(page)).toContain('Résumé');
  await expect(failure(page)).toHaveCount(0);
});
