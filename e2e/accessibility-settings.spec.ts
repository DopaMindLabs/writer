import type { Page } from '@playwright/test';
import { test, expect, reseedAndGoHome, gotoFirstDoc } from './_helpers';
import { textContrastRatio } from './_contrast';

const gotoAccessibilityTab = async (page: Page): Promise<void> => {
  await reseedAndGoHome(page);
  await page.goto('/#/settings?tab=accessibility');
  await page.waitForFunction(
    () => !document.body.innerText.includes('Booting…'),
  );
  await expect(
    page.getByRole('heading', { name: 'Accessibility', level: 1 }),
  ).toBeVisible();
};

test.describe('Mode tabs', () => {
  test('keyboard focus is one thin ink line, and thicker once enhanced focus is on', async ({
    page,
  }) => {
    await reseedAndGoHome(page);
    await gotoFirstDoc(page);
    const readTab = page.getByRole('link', { name: 'Read', exact: true });
    await readTab.focus();
    await expect(readTab).toHaveCSS('outline-style', 'solid');
    await expect(readTab).toHaveCSS('outline-width', '1px');
    await expect(readTab).toHaveCSS('outline-color', 'rgb(17, 17, 17)');

    await page.locator('html').evaluate((html) => { html.dataset.focus = 'enhanced'; });
    await expect(readTab).toHaveCSS('outline-width', '2px');
  });

  test('a click leaves no outline', async ({ page }) => {
    await reseedAndGoHome(page);
    await gotoFirstDoc(page);
    const readTab = page.getByRole('link', { name: 'Read', exact: true });
    await readTab.click();
    await expect(readTab).toHaveCSS('outline-style', 'none');
  });

  for (const [theme, minimum] of [
    ['light', 4.5],
    ['dark', 4.5],
    ['hc-light', 7],
    ['hc-dark', 7],
  ] as const) {
    test(`tabs that are not chosen stay readable in ${theme}`, async ({ page }) => {
      await page.addInitScript((id) => {
        localStorage.setItem('lorem-ui', JSON.stringify({ theme: id }));
      }, theme);
      await reseedAndGoHome(page);
      await gotoFirstDoc(page);
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const readTab = page.getByRole('link', { name: 'Read', exact: true });
      await expect.poll(() => textContrastRatio(readTab, 'header')).toBeGreaterThanOrEqual(minimum);
    });
  }
});

test.describe('Accessibility settings panel', () => {
  test('exposes every preference control', async ({ page }) => {
    await gotoAccessibilityTab(page);
    await expect(
      page.getByRole('radiogroup', { name: 'Theme & contrast' }),
    ).toBeVisible();
    await expect(
      page.getByRole('radiogroup', { name: 'Motion' }),
    ).toBeVisible();
    await expect(page.getByRole('group', { name: 'Text size' })).toBeVisible();
    await expect(
      page.getByRole('group', { name: 'Line spacing' }),
    ).toBeVisible();
    await expect(
      page.getByRole('switch', { name: 'Always underline links' }),
    ).toBeVisible();
    await expect(
      page.getByRole('switch', { name: 'Enhanced focus indicator' }),
    ).toBeVisible();
  });

  test('changing the theme applies and persists', async ({ page }) => {
    await gotoAccessibilityTab(page);
    const themes = page.getByRole('radiogroup', { name: 'Theme & contrast' });
    await themes.getByText('Dark', { exact: true }).click();
    await expect(themes.getByRole('radio', { name: 'Dark', exact: true })).toBeChecked();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const persisted = await page.evaluate(() =>
      localStorage.getItem('lorem-ui'),
    );
    expect(persisted).toContain('"theme":"dark"');
  });

  test('text size, motion, links and focus apply to the document', async ({
    page,
  }) => {
    await gotoAccessibilityTab(page);

    await page
      .getByRole('group', { name: 'Text size' })
      .getByRole('button', { name: 'Large', exact: true })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-text-scale', 'lg');

    await page.getByText('Reduced', { exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');

    await page.getByRole('switch', { name: 'Always underline links' }).click();
    await expect(page.locator('html')).toHaveAttribute(
      'data-link-underline',
      'always',
    );

    await page
      .getByRole('switch', { name: 'Enhanced focus indicator' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-focus', 'enhanced');

    const raw = await page.evaluate(() => localStorage.getItem('lorem-a11y'));
    expect(raw).toContain('"textScale":"lg"');
    expect(raw).toContain('"motion":"reduced"');
  });

  test('a preference survives a reload', async ({ page }) => {
    await gotoAccessibilityTab(page);
    await page
      .getByRole('group', { name: 'Text size' })
      .getByRole('button', { name: 'Extra large' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-text-scale', 'xl');
    await page.reload();
    await page.waitForFunction(
      () => !document.body.innerText.includes('Booting…'),
    );
    await expect(page.locator('html')).toHaveAttribute('data-text-scale', 'xl');
  });

  test('reset restores preferences to their defaults', async ({ page }) => {
    await gotoAccessibilityTab(page);

    await page
      .getByRole('group', { name: 'Text size' })
      .getByRole('button', { name: 'Large', exact: true })
      .click();
    await page
      .getByRole('switch', { name: 'Enhanced focus indicator' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('data-text-scale', 'lg');
    await expect(page.locator('html')).toHaveAttribute('data-focus', 'enhanced');

    await page.getByTestId('a11y-reset').click();

    await expect(page.locator('html')).not.toHaveAttribute(
      'data-text-scale',
      /.*/,
    );
    await expect(page.locator('html')).not.toHaveAttribute('data-focus', /.*/);
  });
});
