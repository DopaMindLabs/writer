import { test, expect, createSpaceFromTemplate, reseedAndGoHome } from './_helpers';

test('Workshop always offers a notebook, including after deleting the last one', async ({ page }) => {
  await reseedAndGoHome(page);
  await createSpaceFromTemplate(page, 'technical');
  const starter = page.getByRole('link', { name: 'Notebook 0 pages', exact: true });
  await expect(starter).toBeVisible();
  const original = await starter.getAttribute('href');
  await starter.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Blank page' }).click();
  await expect(page.getByRole('region', { name: 'Paper page' })).toBeVisible();
  await page.getByRole('button', { name: 'Options for Notebook', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Delete', exact: true }).click();
  await page.getByRole('button', { name: 'Delete notebook', exact: true }).click();
  await expect(starter).toBeVisible();
  const replacement = await starter.getAttribute('href');
  expect(replacement).not.toBe(original);
  await page.reload();
  await expect(starter).toHaveAttribute('href', String(replacement));
  await starter.click();
  await expect(page.getByText('No pages yet')).toBeVisible();
});

test('opens the first notebook directly in an existing empty space after a failed write', async ({ page }) => {
  await reseedAndGoHome(page);
  const space = await createSpaceFromTemplate(page, 'technical');
  // Model an existing space whose backup contained no notebooks.
  await page.evaluate((id) => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('lipsum');
    open.onerror = () => { reject(open.error); };
    open.onsuccess = () => {
      const database = open.result;
      const tx = database.transaction('writerNotebooks', 'readwrite');
      tx.oncomplete = () => { database.close(); resolve(); };
      tx.onabort = () => { database.close(); reject(tx.error); };
      const table = tx.objectStore('writerNotebooks');
      const books = table.index('spaceId').getAllKeys(id);
      books.onsuccess = () => { for (const key of books.result) table.delete(key); };
    };
  }), space);
  await page.reload();
  const entry = page.getByRole('navigation', { name: 'Documents' }).getByRole('button', { name: 'Notebook', exact: true });
  await expect(entry).toBeVisible();
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      if (this.name === 'writerNotebooks') {
        IDBObjectStore.prototype.add = add;
        throw new DOMException('Storage full', 'QuotaExceededError');
      }
      return add.apply(this, args);
    };
  });
  await entry.click();
  await expect(page.getByRole('alert')).toHaveText('Could not create notebook');
  // Both activations reach the same empty state before IndexedDB has committed.
  await entry.evaluate((button: HTMLButtonElement) => {
    button.click();
    button.click();
  });
  await expect(page.getByText('No pages yet')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Notebook 0 pages' })).toHaveAttribute('aria-current', 'page');
  await expect(entry).toHaveCount(0);
});
