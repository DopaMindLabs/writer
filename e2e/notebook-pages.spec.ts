import { test, expect, reseedAndGoHome, createSpaceFromTemplate } from './_helpers';

test('adds photos to a Workshop notebook and preserves their edits on reload', async ({ page }) => {
  await reseedAndGoHome(page);
  await createSpaceFromTemplate(page, 'technical');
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
  await page.getByRole('button', { name: 'Next page' }).click();
  const action = async (name: string) => {
    await page.getByRole('button', { name: 'Page actions' }).click();
    await page.getByRole('menuitem', { name }).click();
  };
  await action('Rotate clockwise');
  await action('Move earlier');
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('img', { name: 'Page 1', exact: true })).toHaveCSS(
    'transform', 'matrix(0, 1, -1, 0, 0, 0)',
  );
  await action('Delete page');
  await page.getByRole('dialog').getByRole('button', { name: 'Delete page' }).click();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
});
