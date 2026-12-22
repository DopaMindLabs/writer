import type { Page } from '@playwright/test';
import { test, expect, reseedAndGoHome, gotoFirstDoc } from './_helpers';

test.use({ viewport: { width: 390, height: 844 } });

const openMenu = async (page: Page) => {
  await page.getByTestId('topbar-doc-menu').click();
  await expect(page.getByTestId('mobile-doc-menu')).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
  await gotoFirstDoc(page);
});

test('renames, then moves the document', async ({ page }) => {
  await openMenu(page);
  await page.getByTestId('doc-menu-rename').click();
  await page.getByTestId('doc-menu-rename-input').fill('The bell');
  await page.getByTestId('doc-menu-rename-save').click();
  await expect(page.getByTestId('topbar-doc-name')).toHaveText('The bell');

  await openMenu(page);
  await page.getByTestId('doc-menu-move').click();
  await page.locator('[data-testid^="doc-menu-move-"]').last().click();
  await expect(page.getByTestId('mobile-doc-menu')).toHaveCount(0);
});

test('saves a version and finds it in the history', async ({ page }) => {
  await page.locator('[contenteditable="true"]').click();
  await page.keyboard.type('Her hands were still cold.');
  await openMenu(page);
  await page.getByTestId('doc-menu-save').click();
  const save = page.getByRole('dialog', { name: 'Save version' });
  await save.getByRole('textbox').fill('Before the cut');
  await save.getByRole('button', { name: 'Save version' }).click();
  await expect(save).toHaveCount(0);

  await openMenu(page);
  await page.getByTestId('doc-menu-history').click();
  await page.getByRole('button', { name: 'Pinned' }).click();
  await page.getByRole('button', { name: 'Named' }).click();
  await page.getByTestId('version-modal-list').getByText('Before the cut').click();
  await expect(page.getByRole('button', { name: /Restore this version/ })).toBeVisible();
  await page.getByTestId('version-back').click();
  await expect(page.getByTestId('version-modal-list')).toBeVisible();
});

test('opens split and the document details', async ({ page }) => {
  await openMenu(page);
  await page.getByTestId('doc-menu-info').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await openMenu(page);
  await page.getByTestId('doc-menu-split').click();
  await expect(page.getByTestId('split-side-left')).toBeVisible();
});

test('deletes the document after asking', async ({ page }) => {
  const url = page.url();
  await openMenu(page);
  await page.getByTestId('doc-menu-delete').click();
  await page.getByRole('alertdialog').or(page.getByRole('dialog')).getByRole('button', { name: /^Delete/ }).click();
  await expect(page).not.toHaveURL(url);
});
