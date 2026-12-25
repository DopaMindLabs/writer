import type { Page } from '@playwright/test';
import { asDeviceId, asOperationId } from 'writer-sync/core';
import type { SyncInboxEntry } from 'writer-sync/operations';
import type { LoremDB } from '../src/core/database/LoremDB';
import { test, expect } from './_helpers';
import { getFirstSpaceIdFromHome, openCoveredContext, openCoveredPage, reseedAndGoHome } from './_helpers';
import { pair } from './_pairing';

/**
 * What a pairing is *for*: writing that exists on one device turning up on the
 * other.
 *
 * Everything up to the six digits can pass while nothing syncs at all — the two
 * devices trust each other and exchange an empty manifest — so this is the only
 * spec that proves the point of the feature. It drives two browser contexts over
 * real WebRTC and the camera-free paste path; two devices on a bench are slice
 * 2A.9, not this.
 */

/** Key transfer, then catch-up, then materialisation — all across a connection. */
const SYNC_TIMEOUT = 30_000;

const keys = Array.from({ length: 80 }, (_, i) => 'bulk' + String(i)).sort();

const importReferences = async (tab: Page): Promise<string> => {
  const spaceId = new URL(tab.url()).hash.split('/')[2];
  await tab.goto(`/#/s/${spaceId}/citations`);
  await tab.getByTestId('citations-add-toggle').click();
  const entries = keys.map((key) =>
    `@article{${key}, author={Writer}, title={Entry ${key}}, year={2026}}`);
  await tab.getByTestId('citations-manual-add-input').fill(entries.join('\n'));
  await tab.getByTestId('citations-manual-add-submit').click();
  await expect(tab.getByTestId('citations-status')).toContainText(/imported 80 citations/i);
  return spaceId;
};

const expectReferences = async (tab: Page, spaceId: string): Promise<void> => {
  await expect.poll(() => tab.evaluate(async (id) => {
    const { db } = window as unknown as { db: LoremDB };
    const rows = await db.citations.where('spaceId').equals(id).toArray();
    return rows.map(({ key }) => key).sort();
  }, spaceId), { timeout: SYNC_TIMEOUT }).toEqual(keys);
};

test('a paired device receives writing the other one already had', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);

  // One device has been written on; the other is new. Seeding both would prove
  // nothing — identical content on two devices is indistinguishable from a
  // transfer that never happened.
  await reseedAndGoHome(page);
  await second.goto('/#/');
  await expect(second.getByRole('link', { name: /Continue writing/i })).toHaveCount(0);

  await pair(page, second);

  // Neither device held a key, so the pairing created the account, sealed what
  // was already written, and catch-up carried it across. Watched live rather
  // than after a reload: navigating tears the connection down, and a device
  // reloaded mid-transfer would be asked about writing still in flight.
  await expect(second.locator('[data-testid^="space-rail-space-"]').first()).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });

  // And it survives the reload, because it was materialised rather than merely
  // received.
  await second.goto('/#/');
  await expect(second.getByRole('link', { name: /Continue writing/i })).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });
});

test('pairing reaches the current space after 257 compacted spaces', async ({
  page, browser, browserName,
}) => {
  test.setTimeout(120_000);
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');
  // Both devices have the same old receipts. They sort before the current
  // writing, so the first page requires an empty request in both directions.
  const history = Array.from({ length: 257 }, (_, index): SyncInboxEntry => ({
    operationId: asOperationId('!old-' + String(index)),
    deviceId: asDeviceId('historical-device'),
    accessScopeId: 'old-space-' + String(index),
    logicalAt: { millis: index, counter: 0 },
    entityTable: 'spaces', entityId: 'old-space-' + String(index),
    result: 'tombstoned', receivedAt: index,
  }));
  for (const tab of [page, second]) {
    await tab.waitForFunction(() => 'db' in window);
    await tab.evaluate(async (receipts) => {
      const { db } = window as unknown as { db: LoremDB };
      await db.syncInbox.bulkPut(receipts);
    }, history);
  }
  const spaceId = await getFirstSpaceIdFromHome(page);
  await expect(second.getByRole('link', { name: /Continue writing/i })).toHaveCount(0);
  await pair(page, second);
  await expect(second.getByTestId('space-rail-space-' + spaceId)).toBeVisible({ timeout: SYNC_TIMEOUT });
});

test('writing done after pairing reaches the other device too', async ({
  page,
  browser,
  browserName,
}) => {
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');

  await pair(page, second);
  await expect(second.locator('[data-testid^="space-rail-space-"]').first()).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });

  // Catch-up answered what the second device had missed. This is the other
  // half: a document created while the two are connected, which no exchange
  // was opened for.
  await page.goto('/#/new');
  await expect(page.locator('[data-testid^="templates-card-"]').first()).toBeVisible();
  await page.getByTestId('templates-name-input').fill('Written after pairing');
  await page.getByTestId('templates-submit').click();
  await page.waitForURL(/#\/s\//);

  await expect(
    second.locator('[data-testid^="space-rail-space-"]'),
  ).toHaveCount(2, { timeout: SYNC_TIMEOUT });

  // A separate editing tab uses the connection the pairing tab still holds.
  const sibling = await openCoveredPage(page.context(), browserName);
  await sibling.goto('/#/new');
  await sibling.getByTestId('templates-name-input').fill('From another tab');
  await sibling.getByTestId('templates-submit').click();
  await sibling.waitForURL(/#\/s\//);
  await expect(second.locator('[data-testid^="space-rail-space-"]')).toHaveCount(3, {
    timeout: SYNC_TIMEOUT,
  });

  // More than the transport queue can hold as individual messages. A single
  // BibTeX import commits all of these edits on the sibling tab.
  const spaceId = await importReferences(sibling);
  await expectReferences(second, spaceId);
});

test('both devices receive every batch when each imported references while disconnected', async ({
  page, browser, browserName,
}) => {
  test.setTimeout(120_000);
  const second = await openCoveredContext(browser, browserName);
  await reseedAndGoHome(page);
  await second.goto('/#/');
  await pair(page, second);
  await expect(second.locator('[data-testid^="space-rail-space-"]').first()).toBeVisible({
    timeout: SYNC_TIMEOUT,
  });
  // Disconnect before either import. Each response exceeds the 64-frame
  // protocol limit and needs the other side to keep reading while sending.
  await Promise.all([page.reload(), second.reload()]);
  const createBibliography = async (tab: Page, name: string) => {
    await tab.goto('/#/new');
    await tab.getByTestId('templates-name-input').fill(name);
    await tab.getByTestId('templates-submit').click();
    await tab.waitForURL(/#\/s\//);
    return importReferences(tab);
  };
  const [firstId, secondId] = await Promise.all([
    createBibliography(page, 'Left library'), createBibliography(second, 'Right library'),
  ]);
  expect(firstId).not.toBe(secondId);
  await pair(page, second);
  await Promise.all([expectReferences(page, secondId), expectReferences(second, firstId)]);
});
