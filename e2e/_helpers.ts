import { test as base, expect } from '@playwright/test';
import type { Browser, BrowserContext, ConsoleMessage, Page } from '@playwright/test';
import { addCoverageReport } from 'monocart-reporter';
import axe from 'axe-core';

/** One grey pixel with a valid IDAT length and checksum for strict PNG decoders. */
export const PNG_1PX =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// Extra pages (e.g. a second collaborating tab) opened during a test. They are
// instrumented for coverage here and flushed in the autoCoverage teardown so
// their line hits reach the ratchet — the default fixture only tracks `page`.
const coveredPages: Page[] = [];
// Contexts opened for a second device. Closed in the teardown *after* their
// coverage is flushed — closing one inside a test closes its pages first, and
// a closed page reports nothing.
const coveredContexts: BrowserContext[] = [];

export const openCoveredPage = async (
  context: BrowserContext,
  browserName: string,
): Promise<Page> => {
  const extra = await context.newPage();
  if (browserName === 'chromium') {
    await extra.coverage.startJSCoverage({ resetOnNavigation: false });
    coveredPages.push(extra);
  }
  return extra;
};

/**
 * A second device: its own context, so it holds its own storage and its own
 * device identity rather than sharing the first device's.
 */
export const openCoveredContext = async (
  browser: Browser,
  browserName: string,
): Promise<Page> => {
  const context = await browser.newContext();
  coveredContexts.push(context);
  const page = await openCoveredPage(context, browserName);
  // The default `page` fixture marks the tours seen before its first
  // navigation; a second device is a genuinely fresh install and would meet the
  // welcome tour over whatever the spec came to do.
  await completeTours(page);
  return page;
};

/**
 * The persisted body of one doc, read straight from IndexedDB.
 *
 * For specs that must know an autosave has durably landed before acting on the
 * database underneath it — polled with `expect.poll` rather than guessed at
 * with a clock, per the no-hardcoded-waits rule. Returns an empty string while
 * the row is absent so a poll can simply keep waiting.
 */
export const readDocBody = (page: Page, docId: string): Promise<string> =>
  page.evaluate(
    (id) =>
      new Promise<string>((resolve, reject) => {
        const open = indexedDB.open('lipsum');
        open.onerror = () => reject(new Error('could not open lipsum db'));
        open.onsuccess = () => {
          const db = open.result;
          const request = db.transaction('docs', 'readonly').objectStore('docs').get(id);
          request.onsuccess = () => {
            const row = request.result as { body?: string } | undefined;
            resolve(row?.body ?? '');
            db.close();
          };
          request.onerror = () => {
            db.close();
            reject(new Error('could not read the docs row'));
          };
        };
      }),
    docId,
  );

export const reseedAndGoHome = async (page: Page): Promise<void> => {
  await page.goto('/?reseed=1#/');
  await page.waitForFunction(() => !document.body.innerText.includes('Booting…'));
};

export const getFirstSpaceIdFromHome = async (page: Page): Promise<string> => {
  const continueLink = page.getByRole('link', { name: /Continue writing/i });
  const href = await continueLink.getAttribute('href');
  if (!href) throw new Error('Expected "Continue writing" link to be present after reseed');
  const match = href.match(/\/s\/([^/?#]+)/);
  if (!match) throw new Error(`Could not parse spaceId from href: ${href}`);
  return match[1];
};

export const openCitations = async (page: Page): Promise<void> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}/citations`);
  await expect(page.getByTestId('citations-pane')).toBeVisible();
};

export const addBibtexCitation = async (page: Page, bibtex: string): Promise<void> => {
  await page.getByRole('button', { name: 'Add', exact: true }).click();
  const form = page.getByTestId('citations-manual-add');
  await expect(form).toBeVisible();
  await page.getByTestId('citations-manual-add-input').fill(bibtex);
  await page.getByTestId('citations-manual-add-submit').click();
  await expect(form).not.toBeVisible();
};

export const openAbstractInSplitView = async (page: Page): Promise<string> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}`);
  await page.getByRole('link', { name: /^Abstract/ }).click();
  await page.getByRole('link', { name: 'Split', exact: true }).click();
  await page.waitForURL(/with=dump/);
  return page.url();
};

export const gotoFirstDoc = async (
  page: Page,
): Promise<{ spaceId: string; docId: string }> => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}`);
  await page.waitForURL(/#\/s\/[^/]+\/d\/[^/]+/);
  const docId = new URL(page.url()).hash.match(/\/d\/([^/?]+)/)?.[1];
  if (!docId) throw new Error(`Could not extract docId from ${page.url()}`);
  return { spaceId, docId };
};

/**
 * Add-doc now lives in a section's ⋯ menu (no direct add button). Open the
 * first section's menu, choose "Add document", and return the inline name
 * input so callers can fill and submit it. `sidebar` defaults to the last
 * `<aside>` (the nav column).
 */
export const openSectionAddDoc = async (
  page: Page,
  sidebar = page.locator('aside').last(),
): Promise<ReturnType<Page['locator']>> => {
  await sidebar
    .locator('[data-testid^="sidebar-section-"][data-testid$="-menu"]')
    .first()
    .click();
  await page.locator('[data-testid$="-add-doc"]').first().click();
  const input = sidebar.locator('[data-testid$="-add-input"]');
  await expect(input).toBeVisible();
  return input;
};

export const createSpaceFromTemplate = async (
  page: Page,
  templateId: string,
  opts?: { name?: string; tag?: string },
): Promise<string> => {
  await page
    .getByRole('link', { name: /Start a new space|Create new space/i })
    .first()
    .click();
  await expect(page.getByTestId('templates-screen')).toBeVisible();
  await page.getByTestId(`templates-card-${templateId}`).click();
  if (opts?.name !== undefined) await page.locator('#space-name').fill(opts.name);
  if (opts?.tag !== undefined) await page.locator('#space-tag').fill(opts.tag);
  await page.getByTestId('templates-submit').click();
  await page.waitForURL(/#\/s\/[^/]+/);
  const spaceId = new URL(page.url()).hash.match(/\/s\/([^/?#]+)/)?.[1];
  if (!spaceId) throw new Error(`Could not extract spaceId from ${page.url()}`);
  return spaceId;
};

export const stubDirectoryPicker = async (page: Page): Promise<void> => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showDirectoryPicker', {
      configurable: true,
      writable: true,
      value: () => Promise.resolve({ name: 'Sync Folder', kind: 'directory' }),
    });
  });
};

const TOURS_STORAGE_KEY = 'lipsum-tours';
const ALL_TOUR_IDS = ['welcome', 'writer', 'citations', 'brainspace'];

/** Mark every guided tour seen, before the page this belongs to navigates. */
export const completeTours = async (page: Page): Promise<void> => {
  await page.addInitScript(
    ({ key, ids }) => {
      try {
        localStorage.setItem(key, JSON.stringify({ version: 1, completed: ids }));
      } catch {
        /* ignore quota / disabled storage */
      }
    },
    { key: TOURS_STORAGE_KEY, ids: ALL_TOUR_IDS },
  );
};

/**
 * `vercel.json`'s CSP only applies to a real Vercel deployment, never to the
 * local Playwright preview (Vite's preview server sets no such header), so a
 * misconfigured directive can't surface here — only the Vercel-preview e2e
 * pipeline (`playwright.preview.config.ts`) sets this flag, opting every spec
 * it runs into failing loudly on any CSP violation instead of silently passing.
 */
const ASSERT_NO_CSP_VIOLATIONS = process.env.E2E_ASSERT_NO_CSP_VIOLATIONS === '1';

// nasa-exception: no-invalid-void-type (a Playwright fixture with no value is typed `void`)
// eslint-disable-next-line @typescript-eslint/no-invalid-void-type
export const test = base.extend<{ autoCoverage: void; failOnCspViolation: void }>({
  autoCoverage: [
    async ({ page, browserName }, use) => {
      await page.addInitScript(
        ({ key, ids }) => {
          try {
            localStorage.setItem(key, JSON.stringify({ version: 1, completed: ids }));
          } catch {
            /* ignore quota / disabled storage */
          }
        },
        { key: TOURS_STORAGE_KEY, ids: ALL_TOUR_IDS },
      );

      // Coverage is collected only for the local suite (monocart reporter,
      // localhost source URLs). The Vercel-preview run targets a remote build
      // and reports no coverage, so skip instrumentation there.
      const enabled = browserName === 'chromium' && !ASSERT_NO_CSP_VIOLATIONS;
      if (enabled) {
        await page.coverage.startJSCoverage({ resetOnNavigation: false });
      }
      await use();
      if (enabled) {
        const jsCoverage = await page.coverage.stopJSCoverage();
        await addCoverageReport(jsCoverage, test.info());
      }
      for (const extra of coveredPages.splice(0)) {
        if (!extra.isClosed()) {
          const cov = await extra.coverage.stopJSCoverage();
          await addCoverageReport(cov, test.info());
        }
      }
      for (const extra of coveredContexts.splice(0)) await extra.close();
    },
    { scope: 'test', auto: true },
  ],
  failOnCspViolation: [
    async ({ page }, use) => {
      if (!ASSERT_NO_CSP_VIOLATIONS) {
        await use();
        return;
      }
      const violations: string[] = [];
      const onConsole = (msg: ConsoleMessage): void => {
        if (msg.type() === 'error' && /Content Security Policy/i.test(msg.text())) {
          violations.push(msg.text());
        }
      };
      page.on('console', onConsole);
      await use();
      page.off('console', onConsole);
      expect(violations, `CSP violation(s) reported by the browser:\n${violations.join('\n')}`).toEqual([]);
    },
    { scope: 'test', auto: true },
  ],
});

interface AxeNode {
  target: string[];
}
interface AxeViolation {
  id: string;
  impact: string | null;
  help: string;
  helpUrl: string;
  nodes: AxeNode[];
}

interface A11yScanOptions {
  context?: string;
  disableRules?: string[];
}

export const expectNoA11yViolations = async (
  page: Page,
  options: A11yScanOptions = {},
): Promise<void> => {
  const { context, disableRules = [] } = options;
  await page.evaluate(axe.source);
  const violations = (await page.evaluate(async (rules: string[]) => {
    const result = await (
      window as unknown as {
        axe: { run: (opts: unknown) => Promise<{ violations: AxeViolation[] }> };
      }
    ).axe.run({
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] },
      rules: Object.fromEntries(rules.map((id) => [id, { enabled: false }])),
    });
    return result.violations;
  }, disableRules)) as AxeViolation[];

  if (violations.length > 0) {
    const summary = violations
      .map(
        (v) =>
          `  [${v.impact ?? 'n/a'}] ${v.id}: ${v.help} (${v.nodes.length} node(s))\n    ${v.helpUrl}`,
      )
      .join('\n');
    throw new Error(
      `axe found ${String(violations.length)} accessibility violation(s)` +
        `${context ? ` on ${context}` : ''}:\n${summary}`,
    );
  }
};

export { expect };
