import type { Page } from '@playwright/test';
import type { LoremDB } from '../src/db/LoremDB';
import { test, expect } from './_helpers';
import {
  openCoveredContext,
  reseedAndGoHome,
  getFirstSpaceIdFromHome,
  gotoFirstDoc,
} from './_helpers';
import { exchangeCodes, pair } from './_pairing';

/**
 * Content inside a space, not just the space itself.
 *
 * `pair-sync.spec.ts` proves that spaces and documents appear on the other
 * device — enough to show a pairing works at all, and it passes while the things
 * a user actually writes stay put. A brain-space note is an ordinary synced row,
 * so it and the text inside it should cross with the far canvas already on
 * screen, without anyone reopening anything.
 *
 * A document is the harder half: its editor renders from a CRDT log no frame
 * ever touches, so the arriving row is not enough on its own.
 */

const SYNC_TIMEOUT = 30_000;

const noteCards = (page: Awaited<ReturnType<typeof openCoveredContext>>) =>
  page
    .getByTestId('brain-canvas-content')
    .locator(':scope > [data-testid^="brain-note-"]');

test('a note written after pairing reaches the other device', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  // Read before pairing: pairing leaves this device in settings, not at home.
  const spaceId = await getFirstSpaceIdFromHome(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(second.locator('[data-testid^="space-rail-space-"]').first()).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });

  await page.goto(`/#/s/${spaceId}/brain-space`);
  await expect(page.getByTestId('brain-canvas-toolbar')).toBeVisible();
  const before = await noteCards(page).count();
  await page.getByTestId('brain-canvas-tool-question').click();
  await expect(noteCards(page)).toHaveCount(before + 1);

  // The second device is already sitting on the canvas, so nothing here
  // remounts: the note must arrive on the live query, not on a revisit.
  await second.goto(`/#/s/${spaceId}/brain-space`);
  await expect(second.getByTestId('brain-canvas-toolbar')).toBeVisible();
  await expect(noteCards(second)).toHaveCount(before + 1, { timeout: SYNC_TIMEOUT });

  // And what is written *in* it, with the far canvas already on screen.
  const note = noteCards(page).last();
  const noteId = await note.getAttribute('data-testid');
  const id = String(noteId).replace(/^brain-note-/, '');
  await note.getByTestId(`brain-note-${id}-body`).click();
  await page.getByTestId(`brain-note-${id}-body-input`).fill('Written on the far side');
  await page.getByTestId(`brain-note-${id}-body-input`).blur();

  await expect(
    second.getByTestId(`brain-note-${id}-body`),
  ).toContainText('Written on the far side', { timeout: SYNC_TIMEOUT });
});

test('text typed after pairing reaches an editor the other device already has open', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  // Before pairing, for the same reason as above.
  const { spaceId, docId } = await gotoFirstDoc(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(second.locator('[data-testid^="space-rail-space-"]').first()).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });

  // The far editor is opened first and never touched again: the words have to
  // reach the document on screen, not the one a revisit would rebuild.
  await second.goto(`/#/s/${spaceId}/d/${docId}`);
  await expect(second.getByTestId('document-body')).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });

  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await expect(page.getByTestId('document-body')).toBeVisible();
  await page.getByTestId('document-body').click();
  await page.keyboard.type('Crossing the pairing');

  await expect(second.getByTestId('document-body')).toContainText(
    'Crossing the pairing',
    { timeout: SYNC_TIMEOUT },
  );
});

/** Read through the test build's decrypted view, just as Version History does. */
const draftAndHistory = (page: Page, id: string) => page.evaluate(async (docId) => {
  const holdsDrafts = (value: unknown): value is Pick<LoremDB, 'docs' | 'revisions'> =>
    typeof value === 'object' && value !== null && 'docs' in value && 'revisions' in value;
  const { db } = window;
  if (!holdsDrafts(db)) throw new Error('Expected documents and revisions in the test database');
  const doc = await db.docs.get(docId);
  const history = await db.revisions.where('docId').equals(docId).toArray();
  return {
    body: doc?.body ?? '',
    saved: history.filter((row) => row.label === 'pre-sync').map((row) => row.text),
  };
}, id);

test('reconnect preserves both offline edits to the same draft across reload', async ({
  page, browser, browserName,
}) => {
  test.setTimeout(120_000);
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  const { spaceId, docId } = await gotoFirstDoc(page);
  await second.goto('/#/');
  await pair(page, second);
  await expect.poll(async () => (await draftAndHistory(second, docId)).body, {
    timeout: SYNC_TIMEOUT,
  }).not.toBe('');
  const devices = [page, second];
  await Promise.all(devices.map((device) => device.reload()));
  const edits = ['Mac offline edit', 'Phone offline edit'];
  for (const [index, device] of devices.entries()) {
    await device.goto(`/#/s/${spaceId}/d/${docId}`);
    await device.getByTestId('document-body').click();
    await device.keyboard.insertText(edits[index]);
    await expect.poll(async () => (await draftAndHistory(device, docId)).body).toContain(edits[index]);
    await device.goto('/#/settings?tab=deviceSync');
    await device.locator('[data-testid^="trusted-device-reconnect-"]').click();
  }
  await exchangeCodes(page, second);
  for (const device of devices) await device.getByTestId('pairing-verification-confirm').click();
  for (const device of devices) await expect(device.getByTestId('pair-device-complete')).toBeVisible();

  const recovered = async () => {
    const versions = await Promise.all(devices.map((device) => draftAndHistory(device, docId)));
    return versions[0].body === versions[1].body && versions.every(({ body, saved }) =>
      edits.every((edit) => body.includes(edit) || saved.some((text) => text.includes(edit))),
    );
  };
  await expect.poll(recovered, { timeout: SYNC_TIMEOUT }).toBe(true);
  await Promise.all(devices.map((device) => device.reload()));
  await expect.poll(recovered, { timeout: SYNC_TIMEOUT }).toBe(true);

  // The preserved edit must also be discoverable from the document.
  await page.goto(`/#/s/${spaceId}/d/${docId}`);
  await expect(page.getByTestId('document-body')).toBeVisible();
  const inspector = page.getByTestId('doc-inspector');
  if (!(await inspector.isVisible())) {
    const history = page.getByTestId('doc-inspector-icons-history');
    if (!(await history.isVisible())) {
      await page.getByRole('button', { name: /doc inspector/i }).click();
    }
    await history.click();
  }
  await inspector.getByTestId('doc-inspector-tab-history').click();
  await expect(inspector.getByText('pre-sync', { exact: true }).first()).toBeVisible();
});
