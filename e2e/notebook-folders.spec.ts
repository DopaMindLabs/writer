import type { Page } from '@playwright/test';
import { test, expect, createSpaceFromTemplate, reseedAndGoHome, expectNoA11yViolations, PNG_1PX } from './_helpers';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const item = (page: Page, name: string) => page.getByRole('menuitem', { name, exact: true });
const input = (page: Page) => page.getByRole('textbox', { name: 'Folder name' });
const open = async (page: Page) => {
  await reseedAndGoHome(page);
  await createSpaceFromTemplate(page, 'technical');
  await page.getByRole('link', { name: 'Notebook 0 pages' }).click();
  await expect(button(page, 'New folder')).toBeVisible();
};
const nameFolder = async (page: Page, title: string) => {
  await input(page).fill(title);
  await input(page).press('Enter');
  await expect(input(page)).toBeHidden();
};
const create = async (page: Page, title: string) => {
  await button(page, 'New folder').click();
  await nameFolder(page, title);
  await expect(button(page, title)).toHaveAttribute('aria-expanded', 'true');
};
const add = async (page: Page, number: number) => {
  await button(page, 'Blank page').click();
  await expect(page.getByText('Page ' + String(number) + ' of ' + String(number), { exact: true })).toBeVisible();
};
// Move in steps so the mouse crosses the activation threshold before the drop.
const dragOver = async (page: Page, source: string, target: string) => {
  const box = await button(page, target).boundingBox();
  if (!box) throw new Error('Missing drag target');
  await button(page, source).hover();
  await page.mouse.down();
  await page.mouse.move(box.x + 30, box.y + box.height / 2, { steps: 14 });
};
const file = async (page: Page, target: string) => {
  await button(page, 'Page actions').click();
  await item(page, 'Move to folder').hover();
  await item(page, target).click();
};

test('folders group paper and photo pages, restore the right page and never delete its contents', async ({ page }) => {
  await open(page);
  await button(page, 'New folder').click();
  await input(page).press('Escape');
  await create(page, 'Logic');
  await add(page, 1);
  const link = page.url();
  await page.getByTestId('notebook-choose-photos-input').setInputFiles({
    name: 'photo.png', buffer: Buffer.from(PNG_1PX, 'base64'), mimeType: 'image/png',
  });
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await button(page, 'Next page').click();
  await file(page, 'New folder…');
  await nameFolder(page, 'Proofs');
  await expect(button(page, 'Proofs')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await file(page, 'No folder');
  await page.goto(link);
  await expect(button(page, 'Logic')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('region', { name: 'Paper page' })).toBeVisible();
  await button(page, 'Logic').dblclick();
  await nameFolder(page, 'Bayes');
  await button(page, 'Options for Bayes folder').click();
  await item(page, 'Move down').click();
  const folders = page.getByRole('button', { name: /^(Bayes|Proofs)$/ });
  await expect(folders.first()).toHaveAccessibleName('Proofs');
  await button(page, 'Options for Bayes folder').click();
  await item(page, 'Move up').click();
  await expect(folders.first()).toHaveAccessibleName('Bayes');
  await button(page, 'Options for Bayes folder').click();
  await item(page, 'Delete folder…').click();
  await expect(page.getByText(/1 page stays in this notebook/)).toBeVisible();
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(button(page, 'Bayes')).toHaveCount(0);
  await page.reload();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Paper page' })).toBeVisible();
});

test('Shift-select and drag pages together, then move them with the keyboard', async ({ page }) => {
  await open(page);
  await create(page, 'Revision');
  await create(page, 'Logic');
  await add(page, 1);
  await add(page, 2);
  await button(page, 'Page 1').click({ modifiers: ['Shift'] });
  const source = button(page, 'Page 1');
  await expect(source).toHaveAttribute('aria-pressed', 'true');
  await expect(button(page, 'Page 2')).toHaveAttribute('aria-pressed', 'true');
  await dragOver(page, 'Page 1', 'Revision');
  await expect(page.getByText('2 pages', { exact: true }).filter({ visible: true }).last()).toBeVisible();
  await page.mouse.up();
  await expect(button(page, 'Revision')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await button(page, 'Page 1').click({ modifiers: ['Shift'] });
  await button(page, 'Page actions').press('Enter');
  await item(page, 'Move to folder').press('ArrowRight');
  await item(page, 'Logic').press('Enter');
  await expect(button(page, 'Logic')).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expectNoA11yViolations(page, { context: 'Notebook folders' });
});

test('folder names and controls stay legible on hover and keyboard focus in each theme', async ({ page }) => {
  await open(page);
  await create(page, 'Proofs');
  await add(page, 1);
  const row = button(page, 'Proofs');
  for (const theme of ['light', 'dark', 'hc-light', 'hc-dark']) {
    await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
    await row.hover();
    await row.focus();
    await expect(button(page, 'New page in Proofs')).toBeVisible();
    await expectNoA11yViolations(page, { context: 'Focused notebook folder in ' + theme });
  }
});

test('the mobile folder picker switches groups and supports inline edits', async ({ page }) => {
  await open(page);
  await create(page, 'Logic');
  await add(page, 1);
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Choose folder, Logic').click();
  await item(page, 'New folder…').click();
  await nameFolder(page, 'Exam');
  await expect(page.getByText('No pages yet')).toBeVisible();
  await button(page, 'Options for Exam folder').click();
  await item(page, 'Rename').click();
  await nameFolder(page, 'Review');
  await expect(button(page, 'Choose folder, Review')).toHaveText(/Review/);
  await button(page, 'Choose folder, Review').click();
  await item(page, 'Logic').click();
  await expect(button(page, 'Page 1')).toHaveAttribute('aria-current', 'page');
  await expect(button(page, 'Choose folder, Logic')).toHaveText(/Logic/);
  await page.setViewportSize({ width: 320, height: 640 });
  await button(page, 'Page actions').click();
  await item(page, 'Move to folder').click();
  const destination = item(page, 'Review');
  await expect(destination).toBeInViewport({ ratio: 1 });
  await destination.click();
  await expect(button(page, 'Choose folder, Review')).toHaveText(/Review/);
});

test('deleting the last page keeps the folder open for another blank page', async ({ page }) => {
  await open(page);
  await add(page, 1);
  await create(page, 'Only');
  await add(page, 1);
  await button(page, 'Page actions').click();
  await item(page, 'Delete page…').click();
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(page.getByText('No pages yet')).toBeVisible();
  await page.reload();
  await expect(button(page, 'Only')).toHaveAttribute('aria-expanded', 'true');
  await add(page, 1);
  await expect(button(page, 'Only')).toHaveAccessibleDescription('1 page');
});

test('folder shortcuts add directly to closed groups, including from the keyboard', async ({ page }) => {
  await open(page);
  await create(page, 'Logic');
  await create(page, 'Exam');
  const logic = button(page, 'Logic');
  await logic.hover();
  await button(page, 'New page in Logic').click();
  await expect(logic).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await button(page, 'Exam').focus();
  await page.keyboard.press('Tab');
  await expect(button(page, 'New page in Exam')).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await item(page, 'New page').press('Enter');
  await expect(button(page, 'Exam')).toHaveAttribute('aria-expanded', 'true');
  await expect(logic).toHaveAccessibleDescription('1 page');
  await expect(button(page, 'Exam')).toHaveAccessibleDescription('1 page');
});

test('folder names survive a storage failure, and deleting an empty folder is reversible until confirmation', async ({ page }) => {
  await open(page);
  await add(page, 1);
  await create(page, 'Logic');
  await button(page, 'New folder').click();
  await input(page).fill('   ');
  await expect(button(page, 'Save folder name')).toBeDisabled();
  await input(page).fill('Proofs');
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === 'writerNotebooks') {
        IDBObjectStore.prototype.put = put;
        throw new DOMException('Storage full', 'QuotaExceededError');
      }
      return put.apply(this, args);
    };
  });
  await button(page, 'Save folder name').click();
  const failed = page.getByText('Couldn’t update this folder. Please try again.');
  await expect(failed).toBeVisible();
  await expect(input(page)).toHaveValue('Proofs');
  await input(page).press('Enter');
  await expect(failed).toBeHidden();
  await expect(button(page, 'Proofs')).toHaveAttribute('aria-expanded', 'true');
  await button(page, 'Options for Proofs folder').click();
  await item(page, 'Move up').click();
  await expect(page.getByRole('button', { name: /^(Proofs|Logic)$/ }).first()).toHaveAccessibleName('Proofs');
  await button(page, 'Proofs').dblclick();
  await nameFolder(page, 'Drafts');
  await button(page, 'Options for Drafts folder').click();
  await item(page, 'Delete folder…').click();
  await expect(page.getByRole('dialog')).toHaveAccessibleDescription(/This folder is empty/);
  await page.getByTestId('confirm-dialog-cancel').click();
  await expect(button(page, 'Drafts')).toHaveAttribute('aria-expanded', 'true');
  await button(page, 'Options for Drafts folder').click();
  await item(page, 'Delete folder…').click();
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(button(page, 'Drafts')).toHaveCount(0);
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
});

test('one thumbnail can be dragged independently, cancelled or returned to Pages', async ({ page }) => {
  await open(page);
  await create(page, 'Logic');
  await create(page, 'Proofs');
  await add(page, 1);
  await add(page, 2);
  const original = page.url();
  await dragOver(page, 'Page 1', 'Logic');
  await page.keyboard.press('Escape');
  await page.mouse.up();
  await expect(page).toHaveURL(original);
  await dragOver(page, 'Page 1', 'Blank page');
  await page.mouse.up();
  await expect(button(page, 'Proofs')).toHaveAccessibleDescription('2 pages');
  await dragOver(page, 'Page 1', 'Logic');
  await page.mouse.up();
  await expect(button(page, 'Logic')).toHaveAttribute('aria-expanded', 'true');
  await expect(button(page, 'Proofs')).toHaveAccessibleDescription('1 page');
  await file(page, 'No folder');
  await expect(button(page, 'Pages 1')).toBeVisible();
  await button(page, 'Proofs').click();
  await expect(page).toHaveURL(original);
  await button(page, 'Pages 1').click();
  await expect(button(page, 'Proofs')).toHaveAttribute('aria-expanded', 'false');
  await button(page, 'Options for Logic folder').click();
  await item(page, 'Move down').click();
  await expect(page.getByRole('button', { name: /^(Proofs|Logic)$/ }).first()).toHaveAccessibleName('Proofs');
  await button(page, 'Proofs').click();
  await button(page, 'Options for Proofs folder').click();
  await item(page, 'Delete folder…').click();
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(page).toHaveURL(original);
  await button(page, 'Page 1').click();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await file(page, 'New folder…');
  await input(page).fill('Cancelled move');
  await button(page, 'Cancel').click();
  await expect(input(page)).toBeHidden();
  await expect(button(page, 'Pages 2')).toBeVisible();
  await expect(button(page, 'Page 1')).toHaveAttribute('aria-current', 'page');
});

test('file an ungrouped thumbnail into an open empty folder and cancel a mobile edit', async ({ page }) => {
  await open(page);
  await add(page, 1);
  const original = page.url();
  await create(page, 'Practice');
  await expect(page.getByText('No pages yet')).toBeVisible();
  const target = button(page, 'Practice');
  await dragOver(page, 'Pages, page 1', 'Practice');
  await page.mouse.up();
  await expect(page).toHaveURL(original);
  await expect(target).toHaveAccessibleDescription('1 page');
  await page.setViewportSize({ width: 390, height: 844 });
  await button(page, 'Choose folder, Practice').click();
  await item(page, 'Pages').click();
  await button(page, 'Choose folder, Pages').click();
  await item(page, 'New folder…').click();
  await input(page).fill('Unfinished');
  await input(page).press('Escape');
  await button(page, 'Choose folder, Pages').click();
  await expect(item(page, 'Unfinished')).toHaveCount(0);
  await item(page, 'Practice').click();
  await expect(page).toHaveURL(original);
});

test('notebook counts, status and brush captions use the same sentence-case Geist style', async ({ page }) => {
  await open(page);
  await create(page, 'Empty');
  await create(page, 'Notes');
  await add(page, 1);
  await page.mouse.move(10, 10);
  const empty = button(page, 'Empty');
  await expect(empty).toHaveAccessibleDescription('0 pages');
  const count = empty.getByText('0', { exact: true });
  await expect(count).toBeVisible();
  for (const label of [count, page.getByText('Page 1 of 1'), page.getByText('Saved', { exact: true })]) {
    await expect(label).toHaveCSS('font-family', /^Geist,/);
    await expect(label).toHaveCSS('font-size', '12px');
    await expect(label).toHaveCSS('letter-spacing', /^(normal|0px)$/);
    await expect(label).toHaveCSS('text-transform', 'none');
  }
  await button(page, 'Pen, default colour').click();
  const panel = page.getByRole('dialog', { name: 'Tool settings' });
  for (const label of ['Tool', 'Colour', 'Width', 'Opacity']) {
    await expect(panel.getByText(label, { exact: true })).toHaveCSS('font-family', /^Geist,/);
    await expect(panel.getByText(label, { exact: true })).toHaveCSS('font-size', '12px');
  }
});

test('hiding the strip preserves the folder, page navigation and a way to file pages', async ({ page }) => {
  await open(page);
  const strip = page.getByRole('navigation', { name: 'Notebook pages' });
  const toggle = button(page, 'Page thumbnails');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(strip).toHaveCSS('width', '208px');
  await create(page, 'Lectures');
  await add(page, 1);
  const first = page.url();
  await add(page, 2);
  const second = page.url();
  const top = (await toggle.boundingBox())?.y;
  for (const name of ['Choose photos', 'Take photo', 'Blank page']) {
    const action = button(page, name);
    expect((await action.boundingBox())?.y).toBe(top);
    await expect(action).toHaveText('');
    await action.hover();
    await expect(page.getByRole('tooltip', { name })).toBeVisible();
  }
  const canvas = page.getByRole('region', { name: 'Paper page' });
  const before = await canvas.boundingBox();
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(strip).toBeHidden();
  await expect(page).toHaveURL(second);
  await expect(page.getByText('Lectures', { exact: true })).toBeVisible();
  await expect.poll(async () => (await canvas.boundingBox())?.width).toBe((before?.width ?? 0) + 208);
  await button(page, 'Previous page').click();
  await expect(page).toHaveURL(first);
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await button(page, 'Next page').click();
  await expect(page).toHaveURL(second);
  await expect(strip).toBeHidden();
  await expectNoA11yViolations(page, { context: 'Hidden page thumbnails' });
  await file(page, 'New folder…');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(input(page)).toBeFocused();
  await nameFolder(page, 'Practice');
  await expect(button(page, 'Practice')).toHaveAttribute('aria-expanded', 'true');
  await expect(page).toHaveURL(second);
});

test('the narrow page row retains the active folder and position with the strip closed', async ({ page }) => {
  await open(page);
  await create(page, 'Probability and statistical inference');
  await add(page, 1);
  await page.setViewportSize({ width: 320, height: 680 });
  const toggle = button(page, 'Page thumbnails');
  await toggle.click();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await expect(page.getByText('Probability and statistical inference', { exact: true })).toBeVisible();
  await add(page, 2);
  await expect(button(page, 'Previous page')).toBeInViewport();
  await expect(button(page, 'Page actions')).toBeInViewport();
  await expect(button(page, 'Redo')).toBeInViewport({ ratio: 1 });
  await button(page, 'Page actions').click();
  await item(page, 'Guides and input…').click();
  await page.getByRole('switch', { name: 'Write with finger' }).click();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Hand')).toHaveCount(0);
  await expect(button(page, 'Pen colour, width and opacity')).toBeInViewport({ ratio: 1 });
  await expect(button(page, 'Redo')).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await toggle.click();
  await expect(button(page, 'Choose folder, Probability and statistical inference')).toBeVisible();
});
