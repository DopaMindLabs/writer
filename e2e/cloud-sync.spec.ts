import type { LoremDB } from '../src/core/database/LoremDB';
import type { Page } from '@playwright/test';
import { test, expect, openCoveredContext, openCoveredPage } from './_helpers';
import { reseedAndGoHome, gotoFirstDoc, expectNoA11yViolations } from './_helpers';

const PASSPHRASE = 'a-strong-passphrase';
// Colour-contrast is asserted only in the high-contrast themes across the suite.
const STRUCTURE_ONLY = { disableRules: ['color-contrast'] };

/** Tick the evaluation-account acknowledgement so sign-in can proceed. */
const acknowledgeSignIn = async (page: Page) => {
  await expect(page.getByTestId('cloud-signin-ack-dialog')).toBeVisible();
  await page.getByTestId('cloud-signin-ack-checkbox').click();
  await page.getByTestId('cloud-signin-ack-continue').click();
};

/** Set up encryption so sign-in becomes available (passphrase before sign-in). */
const setUpEncryption = async (page: Page) => {
  await page.getByTestId('cloud-setup').click();
  await page.getByTestId('passphrase-input').fill(PASSPHRASE);
  await page.getByTestId('passphrase-confirm').fill(PASSPHRASE);
  await page.getByTestId('passphrase-submit').click();
  await expect(page.getByTestId('recovery-code-dialog')).toBeVisible();
  await page.getByTestId('recovery-confirm').click();
  await page.getByTestId('recovery-done').click();
};

test.describe('cloud sync beta gating', () => {
  test('the cloud section is absent without the flag', async ({ page }) => {
    await reseedAndGoHome(page);
    await page.goto('/#/settings?tab=cloudSync');
    await expect(page.getByRole('heading', { name: /^Cloud sync$/ })).toBeVisible();
    await expect(page.getByTestId('cloud-section')).toHaveCount(0);
    await expectNoA11yViolations(page, { context: 'cloud sync tab without the flag', ...STRUCTURE_ONLY });
  });

  test('?cloud-sync=on reveals the section, strips the param and survives reload', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    // The activation param is stripped from the URL once consumed.
    expect(page.url()).not.toContain('cloud-sync');
    // Sign-in is available before a passphrase exists (a clean device signs in first).
    await expect(page.getByTestId('cloud-sign-in')).toBeEnabled();
    await expectNoA11yViolations(page, { context: 'cloud sync tab with the flag', ...STRUCTURE_ONLY });
    // The opt-in persists across a reload.
    await page.reload();
    await expect(page.getByTestId('cloud-section')).toBeVisible();
  });

  test('sign-in is available before a passphrase exists', async ({ page }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    // A clean device may sign in first; the button is no longer disabled.
    await expect(page.getByTestId('cloud-sign-in')).toBeEnabled();
  });

  test('a device with unencrypted writing is turned back until it sets up a passphrase', async ({
    page,
  }) => {
    // Reseed in cloud mode so the seeded rows are plaintext at rest on this
    // keyless device — the exact "unencrypted writing" the guard turns back.
    await page.goto('/?cloud-sync=on&reseed=1#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    // The device is turned back with a "set up first" notice (after the
    // evaluation acknowledgement, which always precedes sign-in).
    await page.getByTestId('cloud-sign-in').click();
    await acknowledgeSignIn(page);
    await expect(page.getByTestId('cloud-sign-in-error')).toContainText(
      /unencrypted writing/i,
    );
    // Once a passphrase seals that writing, sign-in proceeds to the login step.
    await setUpEncryption(page);
    await page.getByTestId('cloud-sign-in').click();
    await acknowledgeSignIn(page);
    await expect(page.getByTestId('cloud-login-dialog')).toBeVisible();
  });

  test('unlocking before an escrow has arrived tells the user to sign in first', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await page.getByTestId('cloud-unlock').click();
    await page.getByTestId('unlock-input').fill('some-passphrase');
    await page.getByTestId('unlock-submit').click();
    // Not "wrong passphrase" — there is simply no key on this device yet.
    await expect(page.getByTestId('unlock-error')).toContainText(/sign in first/i);
    // The dialog dismisses cleanly, leaving the device keyless.
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('passphrase-unlock-dialog')).toHaveCount(0);
  });

  test('sign-in requires the evaluation acknowledgement to be ticked', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await page.getByTestId('cloud-sign-in').click();
    const dialog = page.getByTestId('cloud-signin-ack-dialog');
    await expect(dialog).toBeVisible();
    const warning = dialog.getByTestId('cloud-signin-ack-warning');
    const danger = await warning.evaluate((element) =>
      getComputedStyle(element).getPropertyValue('--danger-base').trim(),
    );
    expect(danger).toBeTruthy();
    await expect(warning).toHaveCSS('--writer-status-edge', danger);
    await expect(warning).toHaveCSS('border-left-style', 'solid');
    const ink = await warning.evaluate((element) => getComputedStyle(element).color);
    await expect(warning.getByText(/no server of its own/i)).toHaveCSS('color', ink);
    await expect(warning.getByText(/valid for 3 days/i)).toHaveCSS('color', ink);
    // The demo/evaluation terms are stated and must be acknowledged.
    await expect(dialog).toContainText(/no server of its own/i);
    await expect(dialog).toContainText(/valid for 3 days/i);
    await expect(page.getByTestId('cloud-signin-ack-continue')).toBeDisabled();
    // The optional backup tick alone does not unlock continue.
    await page.getByTestId('cloud-signin-ack-backup').click();
    await expect(page.getByTestId('cloud-signin-ack-continue')).toBeDisabled();
    await page.getByTestId('cloud-signin-ack-checkbox').click();
    await expect(page.getByTestId('cloud-signin-ack-continue')).toBeEnabled();
    // Cancel backs out without signing in — no login step appears.
    await page.getByTestId('cloud-signin-ack-cancel').click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByTestId('cloud-login-dialog')).toHaveCount(0);
    // Reopening starts unticked: every sign-in re-acknowledges.
    await page.getByTestId('cloud-sign-in').click();
    await expect(page.getByTestId('cloud-signin-ack-continue')).toBeDisabled();
  });

  test('the acknowledgement also dismisses with Escape, without signing in', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await page.getByTestId('cloud-sign-in').click();
    await expect(page.getByTestId('cloud-signin-ack-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('cloud-signin-ack-dialog')).toHaveCount(0);
    await expect(page.getByTestId('cloud-login-dialog')).toHaveCount(0);
  });

  test('forget encryption on this device returns it to the keyless state', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await setUpEncryption(page);
    // With a key present the row offers sign-in/forget; forgetting drops the
    // key and the keyless actions (set-up, unlock) return.
    await page.getByTestId('cloud-forget').click();
    await expect(page.getByTestId('cloud-setup')).toBeVisible();
    await expect(page.getByTestId('cloud-unlock')).toBeVisible();
  });

  test('sign-in opens the email step and cancel dismisses it', async ({ page }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await setUpEncryption(page);
    await page.getByTestId('cloud-sign-in').click();
    await acknowledgeSignIn(page);
    await expect(page.getByTestId('cloud-login-dialog')).toBeVisible();
    await expect(page.getByTestId('cloud-login-input')).toBeVisible();
    await page.getByTestId('cloud-login-cancel').click();
    await expect(page.getByTestId('cloud-login-dialog')).toHaveCount(0);
  });

  test('?cloud-sync=off hides the section again', async ({ page }) => {
    await reseedAndGoHome(page);
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    await page.goto('/?cloud-sync=off#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toHaveCount(0);
  });
});

test.describe('cloud sync key conflict', () => {
  const setup = '/?cloud-sync=on&reseed=1#/settings?tab=cloudSync';
  const signedIn = '/?cloud-sync=on&cloud-devices=registrar#/settings?tab=cloudSync';

  const existingAccount = async (original: Page) => {
    await original.goto(setup);
    await setUpEncryption(original);
    await original.goto(signedIn);
    await expect.poll(() => original.evaluate(() =>
      (window as unknown as { db: LoremDB }).db.cloudCrypto.count(),
    )).toBe(1);
    const account = await original.evaluate(async () => {
      const { db } = window as unknown as { db: LoremDB };
      const [escrow] = await db.cloudCrypto.toArray();
      const [frame] = await db.syncOperations.toArray();
      return { escrow, frame };
    });
    expect(account.frame).toBeDefined();
    return account;
  };

  test('keeps the current cloud writing after old revisions expire', async ({ page }) => {
    await existingAccount(page);
    // Publishing the escrow and authorising the signing device are separate
    // transactions. A fresh profile needs both before it can read the edit.
    await expect.poll(() => page.evaluate(() =>
      (window as unknown as { db: LoremDB }).db.accountDeviceIdentities.count(),
    )).toBe(1);
    const readHistory = () => page.evaluate(async () => {
      const { db } = window as unknown as { db: LoremDB };
      return (await db.syncOperations.toArray()).map(({ entityTable, entityId, operationId }) =>
        ({ entityTable, entityId, operationId }));
    });
    const initial = await readHistory();
    const space = initial.find(({ entityTable }) => entityTable === 'spaces');
    const doc = initial.find(({ entityTable }) => entityTable === 'docs');
    if (!space || !doc) throw new Error('Expected seeded writing in the cloud journal');
    await page.goto(`/?cloud-sync=on&cloud-devices=registrar#/s/${space.entityId}/settings`);
    const name = page.getByTestId('space-settings-name-input');
    await name.fill('Kept for over a year');
    await name.press('Enter');
    const updates = async () => (await readHistory()).filter((frame) =>
      frame.entityTable === 'spaces' && frame.entityId === space.entityId &&
      frame.operationId !== space.operationId);
    await expect.poll(updates).toHaveLength(1);
    const [renamed] = await updates();

    // On the next boot even the most recent revision is outside the window.
    await page.clock.install({ time: new Date(Date.now() + 400 * 86_400_000) });
    await page.goto(signedIn);
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    await expect.poll(readHistory).not.toContainEqual(space);
    const remaining = await readHistory();
    expect(remaining).toContainEqual(renamed);
    expect(remaining).toContainEqual(doc);
    await page.goto(`/#/s/${space.entityId}/settings`);
    await expect(name).toHaveValue('Kept for over a year');
  });

  test('adopts the account key after a retry and keeps local writing across reload', async ({
    page, browser, browserName,
  }) => {
    const account = await existingAccount(await openCoveredContext(browser, browserName));
    await page.goto(setup);
    await setUpEncryption(page);
    const localWriting = (tab: Page) => tab.evaluate(async () => {
      const { db } = window as unknown as { db: LoremDB };
      return (await db.docs.toArray()).map(({ id, body }) => ({ id, body }));
    });
    const before = await localWriting(page);
    expect(before.length).toBeGreaterThan(0);
    // Simulate only the account provider delivering its escrow. Both profiles
    // have real, distinct keys and the app handles the entire unlock.
    await page.evaluate(async (escrow) => {
      const { db } = window as unknown as { db: LoremDB };
      await db.cloudCrypto.put(escrow);
    }, account.escrow);
    await page.goto(signedIn);
    await page.getByRole('button', { name: /unlock now/i }).click();
    const dialog = page.getByTestId('cloud-conflict-dialog');
    const passphrase = dialog.getByTestId('cloud-conflict-passphrase');
    const unlock = dialog.getByTestId('cloud-conflict-unlock');
    await passphrase.fill('incorrect passphrase');
    await unlock.click();
    await expect(dialog.getByRole('alert')).toContainText(/doesn't match/i);
    await expectNoA11yViolations(page, { context: 'retry account unlock', ...STRUCTURE_ONLY });
    expect(await localWriting(page)).toEqual(before);

    await passphrase.fill(PASSPHRASE);
    await unlock.click();
    await expect(dialog).toHaveCount(0, { timeout: 15_000 });
    // A newly opened tab has to hydrate the saved key from scratch.
    const reopened = await openCoveredPage(page.context(), browserName);
    await reopened.goto(signedIn);
    await expect(reopened.getByTestId('cloud-section')).toBeVisible();
    await reopened.reload();
    await expect(reopened.getByTestId('cloud-section')).toBeVisible();
    await expect(reopened.getByText(/locked on another device/i)).toHaveCount(0);
    expect(await localWriting(reopened)).toEqual(before);
    const restoredKey = await reopened.evaluate(async () => {
      const { db } = window as unknown as { db: LoremDB };
      const [escrow] = await db.cloudCrypto.toArray();
      return btoa(String.fromCharCode(...escrow.fingerprint));
    });
    expect(restoredKey).toBe(account.frame.keyId);
  });

  test('replaces a foreign account key without erasing the new profile’s writing', async ({
    page, browser, browserName,
  }) => {
    const original = await openCoveredContext(browser, browserName);
    const account = await existingAccount(original);
    // Only transport is simulated. The second profile never has the original
    // master and never opens this frame. Its own key is still pending.
    await page.goto(setup);
    await setUpEncryption(page);
    const kept = await page.evaluate(async ({ escrow, frame }) => {
      const { db } = window as unknown as { db: LoremDB };
      const [mine] = await db.syncOperations.toArray();
      await db.cloudCrypto.put(escrow);
      await db.syncOperations.put(frame);
      return mine;
    }, account);
    expect(kept.keyId).not.toBe(account.frame.keyId);
    const confirm = async () => {
      await page.getByRole('button', { name: /unlock now/i }).click();
      await page.getByRole('button', { name: /don't have that passphrase/i }).click();
      await page.getByTestId('cloud-conflict-erase-input').fill('ERASE');
    };
    // A warning alone must never authorise deletion after signing out.
    await page.goto('/?cloud-sync=on&cloud-mismatch=1#/settings?tab=cloudSync');
    await confirm();
    await page.getByTestId('cloud-conflict-erase').click();
    await expect(page.getByText(/couldn’t erase/i)).toBeVisible();
    expect(await page.evaluate(async (id) => {
      const { db } = window as unknown as { db: LoremDB };
      return Boolean(await db.syncOperations.get(id));
    }, account.frame.operationId)).toBe(true);

    await page.goto(signedIn);
    await confirm();
    await expectNoA11yViolations(page, { context: 'confirm account reset', ...STRUCTURE_ONLY });
    await page.getByTestId('cloud-conflict-erase').click();
    await expect(page.getByTestId('cloud-conflict-dialog')).toHaveCount(0);
    const result = await page.evaluate(async () => {
      const { db } = window as unknown as { db: LoremDB };
      const [escrow] = await db.cloudCrypto.toArray();
      const frames = await db.syncOperations.toArray();
      return {
        keyId: btoa(String.fromCharCode(...escrow.fingerprint)),
        ids: frames.map((frame) => frame.operationId),
      };
    });
    expect(result.keyId).toBe(kept.keyId);
    expect(result.ids).toContain(kept.operationId);
    expect(result.ids).not.toContain(account.frame.operationId);
  });

  test('surfaces the conflict banner and resolves it via the erase step', async ({
    page,
  }) => {
    // The real trigger (a fingerprint mismatch) needs a live two-device sign-in;
    // the ?cloud-mismatch affordance forces the signal so the conflict surface is
    // drivable headlessly. It is gated to the e2e/dev build only.
    await page.goto('/?cloud-sync=on&reseed=1&cloud-mismatch=1#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    await expect(page.getByText(/locked on another device/i)).toBeVisible();

    // Open the resolution dialog and reach both steps.
    await page.getByRole('button', { name: /unlock now/i }).click();
    await expect(page.getByTestId('cloud-conflict-dialog')).toBeVisible();
    await expect(page.getByTestId('cloud-conflict-passphrase')).toBeVisible();
    await page
      .getByRole('button', { name: /don't have that passphrase/i })
      .click();
    // The irreversible erase is armed only by typing the confirmation word.
    const eraseButton = page.getByTestId('cloud-conflict-erase');
    await expect(eraseButton).toBeVisible();
    await expect(page.getByText(/when this device syncs/i)).toBeVisible();
    await expect(page.getByTestId('cloud-conflict-erase-warning')).toContainText(/local copies and backups/i);
    await expect(eraseButton).toBeDisabled();
    await page.getByTestId('cloud-conflict-erase-input').fill('ERASE');
    await expect(eraseButton).toBeEnabled();

    // Erasing resolves the mismatch: the banner and dialog fall away.
    await eraseButton.click();
    await expect(page.getByText(/locked on another device/i)).toHaveCount(0);
    await expect(page.getByTestId('cloud-conflict-dialog')).toHaveCount(0);
  });
});

test.describe('cloud sync four-device beta limit', () => {
  test('a blocked device sees the hard-block banner and no key action', async ({
    page,
  }) => {
    // The real trigger (a signed-in fifth device against a full registry) needs
    // a live account; the ?cloud-devices affordance forces the blocked signal so
    // the surface is drivable headlessly. Gated to the e2e/dev build only.
    await page.goto('/?cloud-sync=on&reseed=1&cloud-devices=full#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();

    await expect(page.getByTestId('cloud-device-limit')).toBeVisible();
    await expect(page.getByText(/supports four devices/i)).toBeVisible();
    // The blocked banner offers no key-minting action of its own.
    await expect(page.getByTestId('cloud-keyless-locked')).toHaveCount(0);
    await expect(page.getByTestId('cloud-keyless-nokey')).toHaveCount(0);
    await expect(page.getByTestId('cloud-keyless-checking')).toHaveCount(0);

    // Leaving settings tears the panel down cleanly (unsubscribes its stores).
    await page.goto('/#/');
    await expect(page.getByTestId('cloud-section')).toHaveCount(0);
  });

  test('the beta notice names the four-device limit', async ({ page }) => {
    await page.goto('/?cloud-sync=on#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    await expect(page.getByText(/four devices per account/i)).toBeVisible();
  });
});

test.describe('cloud sync encrypted reads (real IndexedDB)', () => {
  test('reads content back after unlock without an IndexedDB transaction crash', async ({
    page,
  }) => {
    // The encryption middleware must keep the IndexedDB transaction alive across
    // the async decrypt of every read. When it didn't, the first encrypted read
    // once a key was present threw "InvalidStateError: The transaction has
    // finished" and the app fell to its error boundary. Real Chromium reproduces
    // the auto-commit timing that fake-indexeddb (the unit suite) does not, so
    // this is the regression's home: it exercises the content reads a user hits
    // on a fresh cloud-enabled load — Home listing spaces, then opening a doc.
    const uncaught: string[] = [];
    page.on('pageerror', (error) => uncaught.push(error.message));

    // Seed straight into a cloud-enabled database and set a passphrase, so a
    // content key seals and opens every synced-table read. (Reseeding into the
    // plain database first and enabling cloud afterwards does not carry the rows
    // across the addon's IndexedDB version bump.) setUpEncryption only succeeds
    // when the cloud section is live, so this also proves the path is active.
    await page.goto('/?cloud-sync=on&reseed=1#/settings?tab=cloudSync');
    await expect(page.getByTestId('cloud-section')).toBeVisible();
    await setUpEncryption(page);

    // A full reload boots the app cloud-enabled with the key hydrated from the
    // keystore before anything reads the database.
    await page.reload();

    // Home queries the encrypted `spaces` table; a divergent transaction would
    // crash here instead of rendering the seeded space.
    await page.goto('/#/');
    await expect(page.getByRole('link', { name: /Continue writing/i })).toBeVisible();

    // Opening a document reads the encrypted `docs` row and lists its siblings —
    // the exact `query`/`get` paths that threw before the fix.
    const { docId } = await gotoFirstDoc(page);
    expect(docId).toBeTruthy();

    await expect(page.getByText(/Unexpected Application Error/i)).toHaveCount(0);
    expect(uncaught, `uncaught page errors:\n${uncaught.join('\n')}`).toEqual([]);
  });
});
