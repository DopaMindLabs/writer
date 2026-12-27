import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { completeTours, createSpaceFromTemplate, PNG_1PX, readDocBody } from '../../e2e/_helpers';
import * as origins from './origins';
import { macDeviceSync } from '../deviceSync.mjs';

const revision = 'Lantern';
const original = 'Marigold';
const edited = 'Quicksilver';
const image = { name: 'sketch.png', mimeType: 'image/png', buffer: Buffer.from(PNG_1PX, 'base64') };

const openLibrary = async (page: Page) => {
  await completeTours(page);
  await page.goto('/');
  await expect(page.getByTestId('home-start-new-space')).toBeVisible();
  await expect(page.getByRole('link', { name: /Continue writing/i })).toHaveCount(0);
  const webEntry = new URL(page.url()).origin === origins.web.origin;
  await expect(page.getByTestId('home-device-sync')).toHaveCount(webEntry || macDeviceSync ? 1 : 0);
  return page;
};

const currentDoc = async (page: Page) => {
  await page.waitForURL(/#\/s\/[^/]+\/d\/[^/]+/);
  const match = /#\/s\/([^/]+)\/d\/([^/?#]+)/.exec(page.url());
  if (!match) throw new Error('Expected the editor to open');
  await expect(page.getByTestId('document-body')).toBeVisible();
  return { space: match[1], doc: match[2], url: page.url() };
};

// Import remaps document IDs and may open a different chapter first.
const openAbstract = async (page: Page) => {
  const link = page.getByRole('link', { name: /^Abstract/ });
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  if (!href) throw new Error('Expected the Abstract document link');
  await link.click();
  await expect(page).toHaveURL(new URL(href, page.url()).href);
  await expect(page.getByTestId('topbar-doc-name')).toHaveText('Abstract');
  return currentDoc(page);
};

const write = async (page: Page, text: string) => {
  const { doc } = await currentDoc(page);
  const body = page.getByTestId('document-body');
  // The editable surface appears before collaboration loads even a blank draft's first paragraph.
  await expect(body).not.toHaveJSProperty('childElementCount', 0);
  await body.click();
  await expect(body).toBeFocused();
  await body.press('ControlOrMeta+A');
  await body.pressSequentially(text);
  await expect(body).toHaveText(text);
  await expect.poll(() => readDocBody(page, doc)).toContain(text);
};

const openHistory = async (page: Page) => {
  const inspector = page.getByTestId('doc-inspector');
  if (!(await inspector.isVisible())) {
    const icons = page.getByTestId('doc-inspector-icons-history');
    if (!(await icons.isVisible())) await page.getByRole('button', { name: /doc inspector/i }).click();
    await icons.click();
  }
  await inspector.getByTestId('doc-inspector-tab-history').click();
  await expect(page.getByTestId('doc-inspector-pane-history')).toBeVisible();
};

const createSpace = async (page: Page) => {
  await createSpaceFromTemplate(page, 'technical', { name: 'Archive transfer' });
  const source = await openAbstract(page);
  await write(page, revision);
  await openHistory(page);
  await page.getByTestId('history-save-version').click();
  await page.getByTestId('save-version-label').fill('Early version');
  await page.getByTestId('save-version-submit').click();
  await expect(page.getByTestId('save-version-dialog')).toBeHidden();
  await write(page, original);

  await page.goto('/#/s/' + source.space + '/brain-space');
  await page.getByTestId('brain-canvas-tool-question').click();
  const openDetails = page
    .getByTestId('brain-canvas-content')
    .getByRole('button', { name: 'Open details', exact: true });
  await expect(openDetails).toHaveCount(1);
  await openDetails.hover();
  await openDetails.click();
  const drawer = page.getByTestId('brain-detail-drawer');
  await drawer.getByTestId('brain-detail-drawer-attachments-input').setInputFiles(image);
  await expect(drawer.getByTestId('brain-detail-drawer-attachments-count')).toHaveText('1 / 2');
  await page.getByTestId('brain-detail-drawer-close').click();
  return source;
};

const exportArchive = async (page: Page, space: string) => {
  await page.goto('/#/s/' + space + '/settings?tab=backups');
  const pending = page.waitForEvent('download');
  await page.getByTestId('space-settings-backups-snapshot').click();
  const download = await pending;
  expect(download.suggestedFilename()).toMatch(/\.zip$/);
  return download.path();
};

const tryTruncatedArchive = async (page: Page, archive: string) => {
  const zip = await readFile(archive);
  await page.goto('/#/settings?tab=export');
  await page.getByTestId('settings-import-file-input').setInputFiles({
    name: 'incomplete.zip',
    mimeType: 'application/zip',
    buffer: zip.subarray(0, Math.floor(zip.length / 2)),
  });
  await expect(page.getByRole('alert')).toContainText('Import failed');
  await page.reload();
  await expect(page.getByTestId('settings-import-button')).toBeEnabled();
  await expect(page.getByTestId(/^space-rail-space-/)).toHaveCount(0);
};

const importArchive = async (page: Page, archive: string) => {
  await page.goto('/#/settings?tab=export');
  await page.getByTestId('settings-import-file-input').setInputFiles(archive);
  const error = page.getByText(/^Import failed:/);
  await expect(page.getByTestId('document-body').or(error)).toBeVisible();
  await expect(error).toHaveCount(0);
  return openAbstract(page);
};

const checkPicture = async (page: Page) => {
  const picture = page.getByRole('img', { name: image.name });
  await expect(picture).toBeVisible();
  await expect(picture).toHaveJSProperty('naturalWidth', 1);
  // The web preview permits blob images but its connect-src policy blocks fetching them.
  const pending = page.waitForEvent('download');
  await picture.evaluate((element) => {
    if (!(element instanceof HTMLImageElement)) throw new Error('Expected a note image');
    const link = document.createElement('a');
    link.href = element.currentSrc;
    link.download = element.alt;
    document.body.append(link);
    link.click();
    link.remove();
  });
  const download = await pending;
  expect(await readFile(await download.path())).toEqual(image.buffer);
};

const checkContents = async (page: Page, text: string) => {
  const { space, url } = await currentDoc(page);
  await page.reload();
  await expect(page.getByTestId('document-body')).toHaveText(text);
  await openHistory(page);
  await page.getByTestId('open-version-modal').click();
  await page.getByTestId('version-modal-list').getByRole('button', { name: /Early version/ }).click();
  await expect(page.getByTestId('diff-view')).toContainText(revision);
  await page.keyboard.press('Escape');
  await page.goto('/#/s/' + space + '/brain-space');
  await checkPicture(page);
  await page.goto(url);
  await expect(page.getByTestId('document-body')).toHaveText(text);
};

test('a space travels from the web to desktop and back as independent, editable copies', async ({
  browserName,
  playwright,
}) => {
  // WebKit's private browsing contexts reject IndexedDB Blob writes. The app
  // uses a persistent WebKit store. A blank path creates a fresh test profile.
  const context = await playwright[browserName].launchPersistentContext('', {
    baseURL: origins.desktop.origin,
  });
  const chromiumBrowser = await playwright.chromium.launch();
  try {
    const web = await openLibrary(await chromiumBrowser.newPage({ baseURL: origins.web.origin }));
    const desktop = await openLibrary(await context.newPage());
    const fresh = await openLibrary(await chromiumBrowser.newPage({ baseURL: origins.web.origin }));

    const source = await createSpace(web);
    const toDesktop = await exportArchive(web, source.space);
    await tryTruncatedArchive(desktop, toDesktop);
    const received = await importArchive(desktop, toDesktop);
    await checkContents(desktop, original);
    await expect(desktop.getByTestId(/^space-rail-space-/)).toHaveCount(1);
    await write(desktop, edited);
    const toWeb = await exportArchive(desktop, received.space);

    const clean = await importArchive(fresh, toWeb);
    await checkContents(fresh, edited);
    const returned = await importArchive(web, toWeb);
    await checkContents(web, edited);
    await web.goto(source.url);
    await checkContents(web, original);

    const copies = [source, received, clean, returned];
    expect(new Set(copies.map((copy) => copy.space)).size).toBe(copies.length);
    expect(new Set(copies.map((copy) => copy.doc)).size).toBe(copies.length);
  } finally {
    await Promise.all([chromiumBrowser.close(), context.close()]);
  }
});
