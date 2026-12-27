import type { Page } from '@playwright/test';
import type { ReplicatedEntityMetadata } from 'writer-sync/core';
import { pair } from './_pairing';
import { test, expect, expectNoA11yViolations, openCoveredContext, openCoveredPage, reseedAndGoHome, createSpaceFromTemplate } from './_helpers';

const smallPhoto = async (page: Page): Promise<Buffer> =>
  Buffer.from(await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 12;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas unavailable');
    context.fillRect(0, 0, 4, 12);
    return canvas.toDataURL('image/png').split(',')[1];
  }), 'base64');

const openPhotoNotebook = async (page: Page): Promise<string> => {
  await reseedAndGoHome(page);
  const spaceId = await createSpaceFromTemplate(page, 'technical');
  const workshop = page.locator('[data-testid$="-sortable"]').filter({
    has: page.locator('[data-testid$="-label"]', { hasText: /^Workshop$/ }),
  });
  await workshop.locator('[data-testid$="-header"] [data-testid$="-menu"]').click();
  await page.getByRole('menuitem', { name: /notebook/i }).click();
  await expect(page.getByText('No pages yet')).toBeVisible();

  const png = await smallPhoto(page);
  await page.getByTestId('notebook-choose-photos-input').setInputFiles(
    ['first.png', 'second.png'].map((name) => ({ name, buffer: png, mimeType: 'image/png' })),
  );
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  return spaceId;
};

test('paired devices receive existing and live notebook images and thumbnails', async ({
  page, browser, browserName,
}) => {
  test.setTimeout(120_000);
  const peer = await openCoveredContext(browser, browserName);
  const spaceId = await openPhotoNotebook(page);
  const address = page.url();
  await peer.goto('/#/');
  await pair(page, peer);
  const timeout = 30_000;
  await expect(peer.getByTestId('space-rail-space-' + spaceId)).toBeVisible({ timeout });
  await page.keyboard.press('Escape');
  await peer.keyboard.press('Escape');
  await page.goto(address);
  await peer.getByTestId('space-rail-space-' + spaceId).click();
  // The space can arrive before the notebook. Wait for its own link before
  // opening it so the unknown-notebook redirect cannot send us to the editor.
  const link = peer.getByRole('link', { name: /Untitled notebook 2 pages/ });
  await expect(link).toBeVisible({ timeout });
  await link.click();
  await expect(peer.getByText('Page 1 of 2')).toBeVisible({ timeout });

  const checkImages = async (name: string) => {
    const button = peer.getByRole('button', { name, exact: true });
    const thumbnail = button.getByAltText('', { exact: true });
    await expect(thumbnail).toBeVisible({ timeout });
    await button.click();
    const source = peer.getByRole('img', { name, exact: true });
    await expect(source).toBeVisible({ timeout });
    for (const image of [thumbnail, source]) {
      await expect.poll(() => image.evaluate((element) =>
        element instanceof HTMLImageElement && element.naturalWidth > 0)).toBe(true);
    }
  };
  await checkImages('Page 1');
  await checkImages('Page 2');
  await page.getByTestId('notebook-choose-photos-input').setInputFiles({
    name: 'live.png', buffer: await smallPhoto(page), mimeType: 'image/png',
  });
  await checkImages('Page 3');
  await peer.reload();
  await checkImages('Page 3');
});

test('reopens the bookmarked second page without replacing its URL', async ({ page }) => {
  await openPhotoNotebook(page);
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  const address = page.url();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(address);
});

test('preserves ink and transparent pixels in saved pages and thumbnails', async ({ page }) => {
  await openPhotoNotebook(page);
  await page.reload();
  const source = page.getByRole('img', { name: 'Page 1', exact: true });
  const thumbnail = page.getByRole('button', { name: 'Page 1', exact: true }).getByAltText('', { exact: true });
  for (const image of [source, thumbnail]) {
    await expect(image).toBeVisible();
    const pixels = await image.evaluate(async (element) => {
      if (!(element instanceof HTMLImageElement)) throw new Error('Expected a page image');
      await element.decode();
      const context = document.createElement('canvas').getContext('2d');
      if (!context) throw new Error('Canvas unavailable');
      context.drawImage(element, 0, 0);
      const ink = context.getImageData(1, 4, 1, 1).data;
      const paper = context.getImageData(6, 4, 1, 1).data;
      return { ink: [...ink], alpha: paper[3] };
    });
    expect.soft(pixels).toEqual({ ink: [0, 0, 0, 255], alpha: 0 });
  }
});

test('rejects the whole selection when the photos would exceed the page limit', async ({ page }) => {
  await openPhotoNotebook(page);
  const buffer = await smallPhoto(page);
  const input = page.getByTestId('notebook-choose-photos-input');
  await input.setInputFiles(Array.from({ length: 99 }, (_, index) => ({
    name: `photo-${String(index)}.png`, buffer, mimeType: 'image/png',
  })));
  await expect(page.getByRole('status').filter({ hasText: '98 more photos' })).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await input.setInputFiles({ name: 'one.png', buffer, mimeType: 'image/png' });
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
});

test('adds photos to a Workshop notebook and preserves their edits when reopened', async ({ page, context, browserName }) => {
  await openPhotoNotebook(page);
  await page.getByRole('button', { name: 'Next page' }).click();
  const action = async (name: string) => {
    await page.getByRole('button', { name: 'Page actions' }).click();
    await page.getByRole('menuitem', { name }).click();
  };
  await action('Rotate clockwise');
  await action('Move earlier');
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  const reopened = await openCoveredPage(context, browserName);
  await reopened.goto(page.url());
  await expect(reopened.getByRole('img', { name: 'Page 1', exact: true })).toHaveCSS(
    'transform', 'matrix(0, 1, -1, 0, 0, 0)',
  );
  await action('Delete page');
  await page.getByRole('dialog').getByRole('button', { name: 'Delete page' }).click();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await action('Delete page');
  await page.getByRole('dialog').getByRole('button', { name: 'Delete page' }).click();
  await expect(page.getByText('No pages yet')).toBeVisible();
  await expect(page).not.toHaveURL(/[?&]page=/);
  await expect(page.getByRole('button', { name: 'Choose photos' })).toBeFocused();
});

test('restores a renamed notebook and its photos into an independent space', async ({ page }) => {
  const spaceId = await openPhotoNotebook(page);
  const originalNotebookUrl = page.url();
  await page.getByRole('button', { name: 'Options for Untitled notebook' }).click();
  await page.getByRole('menuitem', { name: 'Rename' }).click();
  const title = page.getByRole('textbox', { name: 'Rename Untitled notebook' });
  await title.fill('Field sketches');
  await title.press('Enter');
  const link = page.getByRole('link', { name: /Field sketches/ });
  await expect(link).toBeVisible();

  await page.goto(`/#/s/${spaceId}/settings?tab=backups`);
  const downloaded = page.waitForEvent('download');
  await page.getByTestId('space-settings-backups-snapshot').click();
  const archive = await (await downloaded).path();
  await page.goto('/#/settings?tab=export');
  await page.getByTestId('settings-import-file-input').setInputFiles(archive);
  await page.waitForURL((url) => url.hash.startsWith('#/s/') && !url.hash.includes(spaceId));
  await link.click();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Page 1', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Options for Field sketches' }).click();
  await page.getByRole('menuitem', { name: 'Delete', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Delete notebook' }).click();
  await page.waitForURL(/#\/s\/[^/]+\/d\//);
  await expect(link).toHaveCount(0);

  await page.goto(originalNotebookUrl);
  await expect(link).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
});

test('keeps existing pages after a failed photo and allows another capture', async ({ page }) => {
  await openPhotoNotebook(page);
  const camera = page.getByTestId('notebook-take-photo-input');
  const error = page.getByText('Could not add the selected photo');
  await camera.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.from('broken') });
  await expect(error).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await camera.setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: await smallPhoto(page) });
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  await expect(error).toHaveCount(0);
});

interface StoredPage extends ReplicatedEntityMetadata {
  id: string;
  notebookId: string;
  order: number;
  spaceId: string;
}

// Simulate a notebook restored with a valid vector on one page and damaged
// vector data on another. Capture creates photos only.
const addStoredVectors = async (page: Page, spaceId: string): Promise<void> => {
  await page.evaluate((space) => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('lipsum');
    open.onerror = () => { reject(open.error); };
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(['writerNotebookPages', 'writerNotebookAssets'], 'readwrite');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
      const pages = tx.objectStore('writerNotebookPages');
      const assets = tx.objectStore('writerNotebookAssets');
      const rows = pages.index('spaceId').getAll(space) as IDBRequest<StoredPage[]>;
      rows.onsuccess = () => {
        rows.result.sort((a, b) => a.order - b.order).forEach((row, index) => {
          const mime = 'application/vnd.dopamind.writer-notebook-vector+json';
          const vector = {
            version: 1, width: 8, height: 12,
            paths: [{ d: 'M0 0L8 12Z', fill: index === 0 ? '#132' : 'invalid' }],
          };
          const blob = new Blob([JSON.stringify(vector)], { type: mime });
          const id = crypto.randomUUID();
          assets.add({
            id, notebookId: row.notebookId, spaceId: row.spaceId, pageId: row.id,
            accessScopeId: row.accessScopeId, mutationId: crypto.randomUUID(),
            createdBy: row.createdBy, updatedBy: row.updatedBy, logicalUpdatedAt: row.logicalUpdatedAt,
            kind: 'vector', mime, size: blob.size, blob, createdAt: Date.now(),
          });
          pages.put({ ...row, vectorAssetId: id });
        });
      };
    };
  }), spaceId);
  await page.reload();
};

test('shows a validated vector and falls back to the original for a damaged page', async ({ page }) => {
  const spaceId = await openPhotoNotebook(page);
  await addStoredVectors(page, spaceId);
  const vector = page.getByRole('img', { name: 'Page 1 vector' });
  await expect(vector).toBeVisible();
  await page.getByRole('tab', { name: 'Original' }).click();
  await expect(page.getByRole('img', { name: 'Page 1', exact: true })).toBeVisible();
  await page.getByRole('tab', { name: 'Vector' }).click();
  await expect(vector).toBeVisible();
  await page.getByRole('button', { name: 'Next page' }).click();
  const warning = page.getByRole('status').filter({ hasText: /stored vector page could not be validated/ });
  await expect(warning).toBeVisible();
  await expectNoA11yViolations(page, { context: 'Original image with a damaged vector' });
  await expect(warning).toHaveCSS('border-left-color', 'rgb(230, 92, 0)');
  await expect(warning).toHaveCSS('background-color', 'rgb(255, 235, 214)');
  await expect(warning.getByText(/stored vector page could not be validated/)).toHaveCSS('color', 'rgb(17, 17, 17)');
  await expect(page.getByRole('tab', { name: 'Vector' })).toBeDisabled();
  await expect(page.getByRole('img', { name: 'Page 2', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Previous page' }).click();
  await expect(vector).toBeVisible();
});
