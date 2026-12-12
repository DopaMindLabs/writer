import type { Page } from '@playwright/test';
import { test, expect, openCoveredPage, reseedAndGoHome, createSpaceFromTemplate } from './_helpers';

const openPhotoNotebook = async (page: Page): Promise<string> => {
  await reseedAndGoHome(page);
  const spaceId = await createSpaceFromTemplate(page, 'technical');
  const workshop = page.locator('[data-testid$="-sortable"]').filter({
    has: page.locator('[data-testid$="-label"]', { hasText: /^Workshop$/ }),
  });
  await workshop.locator('[data-testid$="-header"] [data-testid$="-menu"]').click();
  await page.getByRole('menuitem', { name: /notebook/i }).click();
  await expect(page.getByText('No pages yet')).toBeVisible();

  const png = Buffer.from(await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 8;
    canvas.height = 12;
    return canvas.toDataURL('image/png').split(',')[1];
  }), 'base64');
  await page.getByTestId('notebook-choose-photos-input').setInputFiles(
    ['first.png', 'second.png'].map((name) => ({ name, buffer: png, mimeType: 'image/png' })),
  );
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  return spaceId;
};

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
