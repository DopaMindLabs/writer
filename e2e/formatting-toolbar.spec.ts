import { expect, getFirstSpaceIdFromHome, reseedAndGoHome, test } from './_helpers';

test('formatting icons reflect mouse and keyboard changes to the same selection', async ({ page }) => {
  await reseedAndGoHome(page);
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto('/#/settings?tab=editor');
  await page.getByTestId('setting-floating-toolbar').getByRole('button', { name: 'On' }).click();
  await page.goto(`/#/s/${spaceId}`);
  const body = page.getByRole('textbox', { name: 'Document body' });
  await body.click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Selected text');
  await page.keyboard.press('ControlOrMeta+a');

  const toolbar = page.getByRole('toolbar', { name: 'Formatting' });
  const bold = toolbar.getByRole('button', { name: 'Bold' });
  const italic = toolbar.getByRole('button', { name: 'Italic' });
  await bold.click();
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await expect(italic).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('ControlOrMeta+i');
  await expect(italic).toHaveAttribute('aria-pressed', 'true');
  await expect(bold).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('ControlOrMeta+i');
  await expect(italic).toHaveAttribute('aria-pressed', 'false');
  await page.keyboard.press('Escape');
  await expect(toolbar).toBeHidden();
});
