import type { LoremDB } from '../src/core/database/LoremDB';
import type { Page } from '@playwright/test';
import { test, expect } from './_helpers';
import { openCoveredContext, openCoveredPage, reseedAndGoHome } from './_helpers';
import { pair } from './_pairing';

/**
 * What two paired devices owe each other once both are being written on.
 *
 * `pair-sync.spec.ts` proves a transfer happens at all, in one direction, with
 * one device empty — the easy case, because there is nothing to reconcile. Here
 * both devices already hold writing, both add to it, and one takes something
 * away, which is the shape of a real session rather than a first pairing.
 *
 * Disconnecting before a rename also exercises the case where a delayed
 * operation arrives just as a writer removes a device.
 */

/** Key transfer, then catch-up, then materialisation — all across a connection. */
const SYNC_TIMEOUT = 30_000;

/** Persistent chrome, so it can be read without navigating anywhere. */
const spaceRail = (page: Page) => page.locator('[data-testid^="space-rail-space-"]');

/** Make a space from the templates screen, and return the id it was given. */
const addSpace = async (page: Page, name: string): Promise<string> => {
  await page.goto('/#/new');
  await expect(page.locator('[data-testid^="templates-card-"]').first()).toBeVisible();
  await page.getByTestId('templates-name-input').fill(name);
  await page.getByTestId('templates-submit').click();
  await page.waitForURL(/#\/s\//);
  const spaceId = new URL(page.url()).hash.match(/\/s\/([^/?#]+)/)?.[1];
  if (spaceId === undefined) throw new Error(`no space id in ${page.url()}`);
  return spaceId;
};

/** Delete a space the way a person does: the danger tab, and its name typed out. */
const deleteSpace = async (page: Page, spaceId: string, name: string): Promise<void> => {
  await page.goto(`/#/s/${spaceId}/settings?tab=danger`);
  await expect(page.getByTestId('space-settings-tab-danger')).toBeVisible();
  await page.getByTestId('space-settings-danger-delete-trigger').click();
  await page.getByTestId('space-settings-delete-dialog-input').fill(name);
  await page.getByTestId('space-settings-delete-dialog-confirm').click();
};

test('spaces made on both devices reach the other one', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');

  await pair(page, second);
  // The seeded writing crosses first; everything after it is the actual subject.
  await expect(spaceRail(second).first()).toBeVisible({ timeout: SYNC_TIMEOUT });
  const held = await spaceRail(page).count();

  // Each device makes something of its own. The device that scanned is the one
  // that used to be stranded: it could only wait for a channel its peer had no
  // reason to open, so its work never left it while the pair looked synced.
  await addSpace(page, 'Alpha from A');
  await addSpace(second, 'Beta from B');

  await expect(spaceRail(page)).toHaveCount(held + 2, { timeout: SYNC_TIMEOUT });
  await expect(spaceRail(second)).toHaveCount(held + 2, { timeout: SYNC_TIMEOUT });
});

test('a space deleted on one device stops existing on the other', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(spaceRail(second).first()).toBeVisible({ timeout: SYNC_TIMEOUT });
  const held = await spaceRail(second).count();

  const doomed = await addSpace(page, 'Doomed');
  await expect(spaceRail(second)).toHaveCount(held + 1, { timeout: SYNC_TIMEOUT });

  // Deleting takes away every row the scope had. What travels is a tombstone,
  // and the peer has to act on it rather than keep what it was given earlier.
  await deleteSpace(page, doomed, 'Doomed');

  await expect(spaceRail(second)).toHaveCount(held, { timeout: SYNC_TIMEOUT });
});

/** How many of the deletions this device holds a peer has confirmed. */
const confirmedDeletions = (page: Page): Promise<number> =>
  page.evaluate(async () => {
    const { db } = window as unknown as {
      db?: {
        syncTombstones?: { toArray: () => Promise<{ acknowledgedBy: string[] }[]> };
      };
    };
    if (!db?.syncTombstones) throw new Error('the app database is not exposed');
    const held = await db.syncTombstones.toArray();
    return held.filter((tombstone) => tombstone.acknowledgedBy.length > 0).length;
  });

/** What deletion state this device is still holding, read through the app's handle. */
const heldDeletions = (page: Page): Promise<number> =>
  page.evaluate(async () => {
    const { db } = window as unknown as {
      db?: { syncTombstones?: { count: () => Promise<number> } };
    };
    if (!db?.syncTombstones) throw new Error('the app database is not exposed');
    return db.syncTombstones.count();
  });

test('removing the last device lets go of the deletions kept for it', async ({
  page,
  browser,
  browserName,
}) => {
  // Pairing twice over is the expensive part of this file, and this test only
  // needs one.
  test.setTimeout(120_000);
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(spaceRail(second).first()).toBeVisible({ timeout: SYNC_TIMEOUT });
  const held = await spaceRail(second).count();

  const doomed = await addSpace(page, 'Doomed');
  await expect(spaceRail(second)).toHaveCount(held + 1, { timeout: SYNC_TIMEOUT });
  await deleteSpace(page, doomed, 'Doomed');
  await expect(spaceRail(second)).toHaveCount(held, { timeout: SYNC_TIMEOUT });

  // A deletion is kept until every paired device has confirmed it, with no
  // window that would ever take it: this device is holding that state now.
  await expect.poll(() => heldDeletions(page)).toBeGreaterThan(0);

  // Sync boot compacts the journal, which is where a deletion every device has
  // confirmed is let go of. This one has been confirmed by the only peer there
  // is, so the reload is what should release it.
  // Deleting the space left this device on the settings screen of a space that
  // no longer exists; the device list is somewhere else entirely. Loading it
  // afresh is also what boots sync again, and boot is when the journal is
  // compacted.
  await page.goto('/#/settings?tab=deviceSync');
  await page.reload();
  await page.locator('[data-testid^="trusted-device-remove-"]').first().click();
  await expect(page.getByText('Removed', { exact: true })).toBeVisible();

  // Removing the device is the release valve. With nobody left to confirm the
  // deletion, what was being held is held for no one.
  await expect
    .poll(() => heldDeletions(page), {
      message: 'removing the last device did not release its deletion state',
    })
    .toBe(0);
});

test('an offline rename cannot restore a deleted space when its device is removed', async ({
  page, browser, browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');
  await pair(page, second);
  const id = await addSpace(page, 'Shared draft');
  const tile = `space-rail-space-${id}`;
  await expect(second.getByTestId(tile)).toBeVisible({ timeout: SYNC_TIMEOUT });

  // Reload ends the live connection. The second device writes while offline.
  await second.reload();
  await second.goto(`/#/s/${id}/settings`);
  const name = second.getByTestId('space-settings-name-input');
  await expect(name).toHaveValue('Shared draft');
  await name.fill('Offline draft');
  await name.press('Enter');
  const readRename = () => second.evaluate(async (spaceId) => {
    const { db } = window as unknown as { db: LoremDB };
    const space = await db.spaces.get(spaceId);
    if (space?.name !== 'Offline draft') return undefined;
    return db.syncOperations.get(String(space.mutationId));
  }, id);
  await expect.poll(readRename).toBeDefined();
  const rename = await readRename();
  if (!rename) throw new Error('Missing signed space rename');

  await deleteSpace(page, id, 'Shared draft');
  await expect(page.getByTestId(tile)).toHaveCount(0);
  await page.goto('/#/settings?tab=deviceSync');
  await expect.poll(() => heldDeletions(page)).toBeGreaterThan(0);
  // A durable provider can deliver an older signed edit between sweeps.
  // Removing the final device must settle it before retiring the deletion.
  await page.evaluate(async (frame) => {
    const { db } = window as unknown as { db: LoremDB };
    await db.syncOperations.put(frame);
  }, rename);
  await page.locator('[data-testid^="trusted-device-remove-"]').first().click();
  await expect(page.getByText('Removed', { exact: true })).toBeVisible();
  await expect.poll(() => heldDeletions(page)).toBe(0);
  const settled = await page.evaluate(async (operationId) => {
    const { db } = window as unknown as { db: LoremDB };
    return (await db.syncInbox.get(operationId))?.result;
  }, rename.operationId);
  expect(settled).toBe('tombstoned');
  await expect(page.getByTestId(tile)).toHaveCount(0);
  // A new tab boots ingestion again from the retained journal.
  const reopened = await openCoveredPage(page.context(), browserName);
  await reopened.goto('/#/settings?tab=deviceSync');
  await expect(spaceRail(reopened).first()).toBeVisible();
  await expect(reopened.getByTestId(tile)).toHaveCount(0);
});

test('a deletion the other device has confirmed is compacted away', async ({
  page,
  browser,
  browserName,
}) => {
  test.setTimeout(120_000);
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(spaceRail(second).first()).toBeVisible({ timeout: SYNC_TIMEOUT });
  const held = await spaceRail(second).count();

  const doomed = await addSpace(page, 'Doomed');
  await expect(spaceRail(second)).toHaveCount(held + 1, { timeout: SYNC_TIMEOUT });
  await deleteSpace(page, doomed, 'Doomed');
  await expect(spaceRail(second)).toHaveCount(held, { timeout: SYNC_TIMEOUT });

  // The peer reads the deletion and says so. That acknowledgement is the only
  // thing that retires a deletion while the device that sent it is still
  // paired: there is no window that would ever do it.
  await expect
    .poll(() => confirmedDeletions(page), {
      message: 'the peer never acknowledged the deletion',
      timeout: SYNC_TIMEOUT,
    })
    .toBeGreaterThan(0);
  const before = await heldDeletions(page);

  // Compaction runs at sync boot, so loading the app again is what acts on an
  // acknowledgement that arrived after the last one.
  await page.goto('/#/settings?tab=deviceSync');
  await page.reload();
  await expect(
    page.locator('[data-testid^="trusted-device-remove-"]').first(),
  ).toBeVisible({ timeout: SYNC_TIMEOUT });

  await expect
    .poll(() => heldDeletions(page), {
      message: 'a deletion the peer had confirmed was never compacted away',
      timeout: SYNC_TIMEOUT,
    })
    .toBeLessThan(before);
});
