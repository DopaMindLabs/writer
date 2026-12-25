import { readFile } from 'node:fs/promises';
import type { Page } from '@playwright/test';
import { parseDocument } from '@dopamindlabs/writer-paper/core';
import { pair } from './_pairing';
import { test, expect, createSpaceFromTemplate, reseedAndGoHome, openCoveredContext, openCoveredPage, PNG_1PX, expectNoA11yViolations } from './_helpers';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const surface = (page: Page) => page.getByRole('region', { name: 'Paper page' });
const open = async (page: Page) => {
  await reseedAndGoHome(page);
  const spaceId = await createSpaceFromTemplate(page, 'technical');
  const workshop = page.getByTestId(/-sortable$/).filter({
    has: page.getByTestId(/-label$/).filter({ hasText: /^Workshop$/ }),
  });
  await workshop.getByTestId(/-header$/).getByTestId(/-menu$/).click();
  await page.getByRole('menuitem', { name: /notebook/i }).click();
  await button(page, 'Blank page').click();
  await expect(button(page, 'Pen, default colour')).toHaveAttribute('aria-pressed', 'true');
  await expect(surface(page)).toBeVisible();
  return spaceId;
};
const menu = async (page: Page, name: string) => {
  await button(page, 'Page actions').click();
  await page.getByRole('menuitem', { name, exact: true }).click();
};
const download = async (page: Page, name: string) => {
  const pending = page.waitForEvent('download');
  await menu(page, name);
  return readFile(await (await pending).path());
};
const ink = async (page: Page) => parseDocument((await download(page, 'Export handwriting (JSON)')).toString());
const stroke = async (page: Page, y = 110) => {
  const box = await surface(page).boundingBox();
  if (!box) throw new Error('Missing writing surface');
  await page.mouse.move(box.x + 98, box.y + y);
  await page.mouse.down();
  await page.mouse.move(box.x + 202, box.y + y + 10, { steps: 10 });
  await page.mouse.up();
};
test('blank page writes, saves, reopens and exports beside a manuscript', async ({ page }) => {
  const space = await open(page);
  await menu(page, 'Guides and input…');
  await button(page, 'Ruled').click();
  await page.getByRole('switch', { name: 'Write with finger' }).click();
  await page.getByRole('switch', { name: 'Ignore touches while the pen is down' }).click();
  await page.keyboard.press('Escape');
  await button(page, 'Pen, default colour').click();
  const panel = page.getByRole('dialog', { name: 'Tool settings' });
  await panel.getByRole('button', { name: 'Slate blue' }).click();
  await panel.getByRole('slider', { name: 'Width' }).press('End');
  await panel.getByRole('button', { name: '80%' }).click();
  await expect(panel.getByRole('img', { name: /Preview.*slate blue pen.*5 pixels.*80 percent/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await stroke(page);
  await expect(button(page, 'Undo')).toBeEnabled();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  const original = await ink(page);
  expect(original.guide).toBe('ruled');
  expect(original.strokes).toHaveLength(1);
  expect(original.strokes[0].style).toMatchObject({ width: 5, opacity: 0.8 });
  await button(page, 'Zoom in').click();
  await expect(page.getByText('125%')).toBeVisible();
  await page.reload();
  await expect(page.getByText('125%')).toBeVisible();
  expect(await ink(page)).toEqual(original);
  await button(page, '125%, back to 100%').click();
  await expect(button(page, '100%, back to 100%')).toBeVisible();
  await button(page, 'Zoom out').click();
  await button(page, 'Fit writing').click();
  const svg = (await download(page, 'Export as SVG')).toString();
  expect(svg).toContain('<path');
  expect(svg).not.toContain('<pattern');
  expect((await download(page, 'Export as PNG')).subarray(1, 4).toString()).toBe('PNG');
  await menu(page, 'Read-only');
  await expect(button(page, 'Pen, default colour')).toHaveCount(0);
  await stroke(page);
  await button(page, 'Edit').click();
  expect(await ink(page)).toEqual(original);
  await page.goto('/#/s/' + space);
  await page.getByRole('link', { name: /^split$/i }).first().click();
  const picker = page.getByTestId('split-right-pane-select');
  await expect(page.getByText('Right —', { exact: true })).toHaveCSS('font-size', '12px');
  await expect(picker).toHaveCSS('font-family', /^Geist,/);
  await picker.selectOption({ label: 'Untitled notebook · page 1' });
  await expect(page).toHaveURL(/with=notebook%3A.+&page=/);
  await expect(button(page, 'Pen, default colour')).toBeVisible();
  expect(await ink(page)).toEqual(original);
  await stroke(page);
  expect((await ink(page)).strokes).toHaveLength(2);
  await expect(page.getByRole('toolbar', { name: 'Writing tools' })).toBeVisible();
  await button(page, 'Highlighter, yellow').click();
  await button(page, 'Highlighter colour, width and opacity').click();
  await expect(page.getByRole('img', { name: /Preview.*yellow highlighter.*22 pixels/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(button(page, 'Highlighter colour, width and opacity')).toBeFocused();
  await picker.selectOption('dump');
  await expect(page).not.toHaveURL(/page=/);
});

test('selection, independent pages, undo, file exchange and deletion', async ({ page }) => {
  await open(page);
  await stroke(page);
  await button(page, 'Pencil, graphite').click();
  await stroke(page, 215);
  await button(page, 'Highlighter, yellow').click();
  await stroke(page, 285);
  await button(page, 'Lasso').click();
  await surface(page).click({ position: { x: 100, y: 110 } });
  await expect(page.getByRole('group', { name: '1 stroke' })).toBeVisible();
  await button(page, 'Move').click();
  await button(page, 'Move right').click();
  await button(page, 'Delete').click();
  await button(page, 'Undo').click();
  await button(page, 'Redo').click();
  await button(page, 'Eraser').click();
  await stroke(page, 215);
  const copy = await ink(page);
  expect(copy.strokes.map((s) => s.brush)).toEqual(['highlighter']);
  await button(page, 'Blank page').click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(button(page, 'Undo')).toBeDisabled();
  const input = page.getByTestId('ink-import');
  await input.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') });
  await expect(page.getByRole('alert')).toContainText('valid Paper JSON');
  await input.setInputFiles({ name: 'page.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(copy)) });
  await page.getByTestId('confirm-dialog-confirm').click();
  expect(await ink(page)).toEqual(copy);
  await menu(page, 'Move earlier');
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await menu(page, 'Delete page…');
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();
  await expect(button(page, 'Page 1')).toBeFocused();
  expect(await ink(page)).toEqual(copy);
});

test('two notebook views see each other’s new strokes and erasures', async ({ page, browserName }) => {
  await open(page);
  const peer = await openCoveredPage(page.context(), browserName);
  await peer.goto(page.url());
  await expect(button(peer, 'Pen, default colour')).toBeVisible();
  await stroke(page);
  await expect.poll(async () => (await ink(peer)).strokes.length).toBe(1);
  await button(peer, 'Eraser').click();
  await stroke(peer);
  await expect.poll(async () => (await ink(page)).strokes.length).toBe(0);
  await expect(button(page, 'Undo')).toBeDisabled();
});

test.describe('Tablet navigation', () => {
  test.use({ hasTouch: true });

  test('a paper page keeps notebook switching and management available at tablet width', async ({ page }) => {
    await open(page);
    await page.setViewportSize({ width: 800, height: 768 });
    await expect(surface(page)).toBeInViewport();
    await expect(button(page, 'Pen, default colour')).toBeInViewport();
    const options = button(page, 'Options for Untitled notebook');
    await expect(options).toBeInViewport();
    await expect(options).toHaveCSS('opacity', '1');
    await options.tap();
    await expect(page.getByRole('menuitem', { name: 'Rename' })).toBeVisible();
    await expect(page.getByRole('menuitem', { name: 'Delete', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await page.getByRole('link', { name: 'Notebook 0 pages', exact: true }).tap();
    await expect(page.getByText('No pages yet')).toBeVisible();
  });
});

test('tablet toolbar, pen contact, touch rejection and multi-finger history', async ({ page }) => {
  await open(page);
  await page.setViewportSize({ width: 840, height: 640 });
  const tools = page.getByRole('toolbar', { name: 'Writing tools' });
  await expect(tools).toBeVisible();
  await expect.poll(async () => (await tools.boundingBox())?.y).toBeGreaterThan(480);
  await menu(page, 'Guides and input…');
  await button(page, 'Ruled').click();
  await page.keyboard.press('Escape');
  const client = await page.context().newCDPSession(page);
  const box = await surface(page).boundingBox();
  if (!box) throw new Error('Missing canvas');
  const contact = { x: box.x + 113, y: box.y + 105 };
  await button(page, 'Pen, default colour').click();
  await client.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const widthTrack = page.getByTestId('slider-track');
  await expect(widthTrack).toBeInViewport();
  const track = await widthTrack.boundingBox();
  if (!track) throw new Error('Missing pen width track');
  const touchPoints = [{ x: track.x + track.width * 0.2, y: track.y + 14 }];
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('slider', { name: 'Width' })).toHaveAttribute('aria-valuetext', '2.2 pixels');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Tool settings' })).toBeHidden();
  await client.send('Input.dispatchMouseEvent', { ...contact, type: 'mousePressed', button: 'left', buttons: 1, pointerType: 'pen', force: 0.6, clickCount: 1 });
  await expect(page.getByRole('status').filter({ hasText: 'Pen down · touches ignored' })).toHaveCount(1);
  await client.send('Input.dispatchMouseEvent', { ...contact, type: 'mouseReleased', button: 'left', pointerType: 'pen', clickCount: 1 });
  await expect(button(page, 'Undo')).toBeEnabled();
  await surface(page).dispatchEvent('pointercancel', { pointerType: 'pen' });
  await expect(page.getByText('Pen down · touches ignored')).toHaveCount(0);
  const tap = async (count: number) => {
    const touchPoints = Array.from({ length: count }, (_, i) => ({ x: contact.x + i * 55, y: contact.y }));
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  };
  await tap(2);
  await expect(button(page, 'Redo')).toBeEnabled();
  await tap(3);
  await expect(button(page, 'Redo')).toBeDisabled();
  const saved = await ink(page);
  expect(saved.strokes[0].points[0].pressure).toBeCloseTo(0.6);
  expect(saved.strokes[0].style.width).toBe(2.2);
});

test('brush settings, theme changes and keyboard commands preserve editable handwriting', async ({ page }) => {
  await open(page);
  await menu(page, 'Guides and input…');
  const guides = page.getByRole('dialog', { name: 'Guides' });
  await guides.getByRole('button', { name: 'Grid' }).click();
  await guides.getByRole('switch', { name: 'Write with finger' }).click();
  await guides.getByRole('switch', { name: 'Ignore touches while the pen is down' }).click();
  await guides.getByRole('button', { name: 'Fit writing' }).click();
  await guides.getByRole('button', { name: '100%' }).click();
  await page.keyboard.press('Escape');
  await expect(guides).toBeHidden();
  await expect(button(page, 'Page actions')).toBeFocused();
  await button(page, 'Pen, default colour').press('Enter');
  const panel = page.getByRole('dialog', { name: 'Tool settings' });
  await panel.getByRole('button', { name: 'Pencil' }).click();
  await panel.getByRole('button', { name: 'Moss' }).press('Space');
  await panel.getByRole('slider', { name: 'Width' }).press('Home');
  await expect(panel.getByRole('slider')).toHaveAttribute('aria-valuetext', '1 pixel');
  await panel.getByRole('button', { name: '60%' }).click();
  await page.keyboard.press('Escape');
  await stroke(page);
  const doc = await ink(page);
  expect(doc.strokes[0]).toMatchObject({ brush: 'pencil', style: { color: '#5f7347', width: 1, opacity: 0.6 } });
  for (const [theme, rgb] of [['dark', '17, 17, 17'], ['hc-dark', '0, 0, 0'], ['hc-light', '255, 255, 255']]) {
    await page.evaluate((name) => { document.documentElement.dataset.theme = name; }, theme);
    await expect(surface(page)).toHaveCSS('background-color', 'rgb(' + rgb + ')');
  }
  expect(await ink(page)).toEqual(doc);
  await button(page, 'Lasso').click();
  await surface(page).click({ position: { x: 100, y: 110 } });
  await button(page, 'Done').click();
  await surface(page).press('Control+z');
  expect((await ink(page)).strokes).toHaveLength(0);
  await surface(page).press('Control+Shift+z');
  await button(page, '100%, back to 100%').click();
  await button(page, 'Fit writing').click();
  expect(await ink(page)).toEqual(doc);
});

const failNextSave = async (page: Page) => {
  await page.evaluate(() => {
    const store = IDBObjectStore.prototype;
    const original = { add: store.add, put: store.put };
    for (const method of ['add', 'put'] as const) {
      store[method] = function (...args) {
        if (this.name === 'writerNotebookAssets') {
          Object.assign(store, original);
          throw new DOMException('Storage full', 'QuotaExceededError');
        }
        return original[method].apply(this, args);
      };
    }
  });
};

test('failed save keeps a recoverable drawing across navigation and retry', async ({ page }) => {
  await open(page);
  await button(page, 'Blank page').click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  await expect(button(page, 'Pen, default colour')).toBeVisible();
  await failNextSave(page);
  await stroke(page);
  await expect(page.getByRole('alert')).toContainText('Couldn’t save this page');
  const warned = await page.evaluate(() => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  });
  expect(warned).toBe(true);
  await button(page, 'Previous page').click();
  await expect(page.getByRole('dialog')).toContainText('Leave without saving?');
  await button(page, 'Stay here').click();
  const copy = await ink(page);
  expect(copy.strokes).toHaveLength(1);
  await button(page, 'Try again').click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await button(page, 'Previous page').click();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await button(page, 'Next page').click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  expect(await ink(page)).toEqual(copy);
  await failNextSave(page);
  await stroke(page, 175);
  await expect(page.getByRole('alert')).toBeVisible();
  await button(page, 'Previous page').click();
  await button(page, 'Leave page').click();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
  await button(page, 'Next page').click();
  await expect(page.getByText('Page 2 of 2')).toBeVisible();
  expect(await ink(page)).toEqual(copy);
});

test('a failed image export can be dismissed without losing ink', async ({ page }) => {
  await open(page);
  await stroke(page);
  await page.evaluate(() => {
    HTMLCanvasElement.prototype.toBlob = (callback) => { callback(null); };
  });
  await menu(page, 'Export as PNG');
  await expect(page.getByRole('alert')).toContainText('Couldn’t export this page');
  await page.getByRole('alert').getByRole('button', { name: 'Dismiss' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  expect((await ink(page)).strokes).toHaveLength(1);
});

test('a stale split link falls back within its notebook and an unknown notebook returns to Brain Space', async ({ page }) => {
  const space = await open(page);
  const route = page.url();
  const book = route.split('/notebooks/')[1].split('?')[0];
  const id = route.split('?page=')[1];
  await page.goto('/#/s/' + space);
  await page.getByRole('link', { name: /^split$/i }).first().click();
  const split = page.url().split('?')[0];
  await page.goto(split + '?with=notebook%3A' + book + '&page=removed');
  await expect(page).toHaveURL(new RegExp('page=' + id));
  await expect(surface(page)).toBeVisible();
  await page.goto(split + '?with=notebook%3Aunknown&page=' + id);
  await expect(page).toHaveURL(/with=dump$/);
  await expect(surface(page)).toHaveCount(0);
});

test('paired notebook devices receive saved ink and live edits in both directions', async ({ page, browser, browserName }) => {
  test.setTimeout(120_000);
  const peer = await openCoveredContext(browser, browserName);
  const spaceId = await open(page);
  const address = page.url();
  await stroke(page);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  const original = await ink(page);
  await peer.goto('/#/');
  await pair(page, peer);
  const timeout = 30_000;
  await expect(peer.getByTestId('space-rail-space-' + spaceId)).toBeVisible({ timeout });
  await page.keyboard.press('Escape');
  await peer.keyboard.press('Escape');
  await page.goto(address);
  await peer.getByTestId('space-rail-space-' + spaceId).click();
  const link = peer.getByRole('link', { name: /Untitled notebook 1 page/ });
  await expect(link).toBeVisible({ timeout });
  await link.click();
  await expect(button(peer, 'Pen, default colour')).toBeVisible({ timeout });
  await expect.poll(() => ink(peer), { timeout }).toEqual(original);
  await button(page, 'Page actions').click();
  await page.getByRole('menuitem', { name: 'Move to folder' }).hover();
  await page.getByRole('menuitem', { name: 'New folder…' }).click();
  const field = page.getByRole('textbox', { name: 'Folder name' });
  await field.fill('Lectures');
  await field.press('Enter');
  await expect(button(peer, 'Lectures')).toHaveAttribute('aria-expanded', 'true', { timeout });
  await expect(page).toHaveURL(address);
  await button(peer, 'Pencil, graphite').click();
  await stroke(peer, 188);
  await expect.poll(async () => (await ink(page)).strokes.length, { timeout }).toBe(2);
  await menu(page, 'Guides and input…');
  await button(page, 'Grid').click();
  await page.keyboard.press('Escape');
  await menu(peer, 'Guides and input…');
  await expect(button(peer, 'Grid')).toHaveAttribute('aria-pressed', 'true', { timeout });
  await peer.keyboard.press('Escape');
  expect(await ink(peer)).toEqual(await ink(page));
});

test('paper page controls and open brush settings pass accessibility checks', async ({ page }) => {
  await open(page);
  await expectNoA11yViolations(page, { context: 'Notebook with blank page' });
  await button(page, 'Pen, default colour').click();
  await expect(page.getByRole('dialog', { name: 'Tool settings' })).toBeVisible();
  await expectNoA11yViolations(page, { context: 'Brush settings' });
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Tool settings' })).toBeHidden();
  const toolbar = page.getByRole('toolbar', { name: 'Writing tools' });
  await expect(toolbar.getByRole('button', { name: 'Pen, default colour', exact: true })).toBeFocused();
  await menu(page, 'Guides and input…');
  // The dialog opens after the menu has released its focus trap and unhidden the page.
  const guides = page.getByRole('dialog', { name: 'Guides' });
  await expect(guides).toBeVisible();
  await expect(guides.getByRole('button', { name: 'None' })).toBeFocused();
  await expectNoA11yViolations(page, { context: 'Guides and input' });
});

test('keeps photo and pen pages in order and reopens custom-colour drawings', async ({ page }) => {
  const space = await open(page);
  const pageId = page.url().split('?page=')[1];
  await page.evaluate(([spaceId, id]) => {
    localStorage.setItem('writer-ink-view:' + spaceId + ':' + id, '{');
  }, [space, pageId]);
  await page.reload();
  await expect(button(page, 'Pen, default colour')).toBeVisible();
  const doc = {
    version: 1, guide: 'off', strokes: [{
      brush: 'pen', id: 'dot', order: 0, style: { color: '#415527', width: 3, opacity: 1 },
      points: [{ x: 25, y: -4 }],
    }],
  };
  await page.getByTestId('ink-import').setInputFiles({
    name: 'custom.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(doc)),
  });
  await page.getByTestId('confirm-dialog-confirm').click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  expect(await ink(page)).toEqual(doc);
  await page.getByTestId('notebook-choose-photos-input').setInputFiles({
    name: 'image.png', buffer: Buffer.from(PNG_1PX, 'base64'), mimeType: 'image/png',
  });
  await expect(button(page, 'Page 2')).toBeVisible();
  await button(page, 'Blank page').click();
  await expect(page.getByText('Page 3 of 3')).toBeVisible();
  await button(page, 'Page 1').click();
  await expect(page.getByText('Page 1 of 3')).toBeVisible();
  expect(await ink(page)).toEqual(doc);
  await page.goto('/#/s/' + space);
  await page.getByRole('link', { name: /^split$/i }).first().click();
  const picker = page.getByTestId('split-right-pane-select');
  await picker.selectOption({ label: 'Untitled notebook · page 3' });
  await expect(picker.getByRole('option', { name: 'Untitled notebook · page 2' })).toHaveCount(0);
  await expect(button(page, 'Lasso')).toBeVisible();
  await button(page, 'Eraser').click();
  await button(page, 'Pen, default colour').click();
  expect((await ink(page)).strokes).toHaveLength(0);
});

test('damaged stroke data leaves other pages usable and the damaged page protected', async ({ page }) => {
  await open(page);
  await stroke(page);
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('lipsum');
    open.onerror = () => { reject(open.error); };
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('writerNotebookAssets', 'readwrite');
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => { db.close(); reject(tx.error); };
      const store = tx.objectStore('writerNotebookAssets');
      const request = store.openCursor();
      request.onsuccess = () => {
        const cursor = request.result;
        if (!cursor) return;
        const row = cursor.value as { kind: string; mime: string };
        if (row.kind === 'ink') cursor.update({ ...row, blob: new Blob(['{}'], { type: row.mime }) });
        else cursor.continue();
      };
    };
  }));
  await page.reload();
  await expect(page.getByText('Couldn’t open the handwriting on this page.')).toBeVisible();
  await expect(button(page, 'Pen, default colour')).toHaveCount(0);
  await button(page, 'Page actions').click();
  await expect(page.getByRole('menuitem', { name: 'Delete page' })).toBeVisible();
  await expect(page.getByRole('menuitem', { name: /Rotate/ })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await button(page, 'Blank page').click();
  await expect(button(page, 'Pen, default colour')).toBeVisible();
  await stroke(page);
  expect((await ink(page)).strokes).toHaveLength(1);
});

test('the width slider supports jumping, dragging and switching brushes without losing settings', async ({ page }) => {
  await open(page);
  await button(page, 'Pen, default colour').click();
  const panel = page.getByRole('dialog', { name: 'Tool settings' });
  const slider = panel.getByRole('slider', { name: 'Width' });
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', '3.1 pixels');
  await panel.getByRole('button', { name: 'Highlighter' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '22');
  const track = panel.getByTestId('slider-track');
  await expect(track).toBeInViewport();
  const box = await track.boundingBox();
  if (!box) throw new Error('Missing width track');
  expect(box.height).toBeGreaterThanOrEqual(28);
  await track.click({ position: { x: box.width / 4, y: 2 } });
  await expect(slider).toHaveAttribute('aria-valuenow', '15');
  await expect(panel.getByText('15 px')).toBeVisible();
  await slider.hover();
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.75, box.y + box.height / 2, { steps: 6 });
  await expect(slider).toHaveAttribute('aria-valuetext', '29 pixels');
  await expect(panel.getByRole('img', { name: /yellow highlighter.*29 pixels/ })).toBeVisible();
  await page.mouse.up();
  await page.evaluate(() => { document.documentElement.dataset.theme = 'hc-dark'; });
  await expect(panel.getByText('explaining away')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await panel.getByRole('button', { name: 'Pen', exact: true }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '3.1');
  await panel.getByRole('button', { name: 'Highlighter' }).click();
  await expect(slider).toHaveAttribute('aria-valuenow', '29');
  await page.keyboard.press('Escape');
  await expect(button(page, 'Highlighter, yellow')).toBeFocused();
  await stroke(page);
  expect((await ink(page)).strokes[0]).toMatchObject({ brush: 'highlighter', style: { width: 29, opacity: 0.8 } });
});

test('one floating toolbar follows the active brush and leaves Space-drag for panning', async ({ page }) => {
  await open(page);
  const bar = page.getByRole('toolbar', { name: 'Writing tools' });
  await expect(bar).toHaveCount(1);
  await expect(bar.getByRole('button')).toHaveCount(8);
  await expect(button(page, 'Hand')).toHaveCount(0);
  const frame = await surface(page).boundingBox();
  const tools = await bar.boundingBox();
  const zoom = await page.getByRole('group', { name: 'Zoom' }).boundingBox();
  const add = await button(page, 'Blank page').boundingBox();
  if (!frame || !tools || !zoom || !add) throw new Error('Missing writing controls');
  expect(tools.y).toBeGreaterThan(frame.y + frame.height - 70);
  expect(tools.x + tools.width).toBeLessThan(zoom.x);
  expect(add.x).toBeGreaterThan(frame.x + frame.width / 2);
  await button(page, 'Pencil, graphite').click();
  const colour = button(page, 'Pencil colour, width and opacity');
  await colour.click();
  const settings = page.getByRole('dialog', { name: 'Tool settings' });
  await settings.getByRole('button', { name: 'Moss' }).click();
  await page.keyboard.press('Escape');
  await expect(colour).toBeFocused();
  await button(page, 'Eraser').click();
  await colour.click();
  await expect(settings.getByRole('button', { name: 'Moss' })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('Escape');
  await expect(settings).toBeHidden();
  await expect(colour).toBeFocused();
  await expect(button(page, 'Pencil, moss')).toHaveAttribute('aria-pressed', 'true');
  await surface(page).focus();
  await expect(surface(page)).toBeFocused();
  await page.keyboard.down('Space');
  await stroke(page);
  await page.keyboard.up('Space');
  await expect(button(page, 'Undo')).toBeDisabled();
  await stroke(page);
  await expect(button(page, 'Undo')).toBeEnabled();
  expect((await ink(page)).strokes).toHaveLength(1);
});
