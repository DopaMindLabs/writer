// A tablet is wide enough for both panes, so its divider is dragged by touch.
// Phones show one side at a time and have no divider.
import { test, expect } from './_helpers';
import { reseedAndGoHome, getFirstSpaceIdFromHome } from './_helpers';

test.use({ viewport: { width: 834, height: 1112 }, hasTouch: true });

test.beforeEach(async ({ page }) => {
  await reseedAndGoHome(page);
});

const openTabletSplit = async (page: import('@playwright/test').Page) => {
  const spaceId = await getFirstSpaceIdFromHome(page);
  await page.goto(`/#/s/${spaceId}`);
  await page.waitForURL(/#\/s\/[^/]+\/d\/[^/]+/);
  const docId = new URL(page.url()).hash.match(/\/d\/([^/?]+)/)?.[1];
  await page.goto(`/#/s/${spaceId}/d/${docId}/split`);
  await page.waitForURL(/with=dump/);
};

test('divider can be dragged with touch on a tablet', async ({
  page,
}) => {
  await openTabletSplit(page);

  const separator = page.getByRole('separator', {
    name: /Resize split panes/i,
  });
  await expect(separator).toHaveAttribute('aria-orientation', 'vertical');
  const before = Number(await separator.getAttribute('aria-valuenow'));

  const box = await separator.boundingBox();
  expect(box).not.toBeNull();
  const startX = box!.x + box!.width / 2;
  const y = box!.y + box!.height / 2;

  // A stable touch-point `id` across start/move lets Chromium correlate the
  // sequence into one continuous gesture; without it the synthesised
  // pointermove stream can break and the drag never registers.
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: startX, y, id: 0 }],
  });
  for (let i = 1; i <= 10; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: startX + i * 15, y, id: 0 }],
    });
  }
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  });

  await expect
    .poll(async () => Number(await separator.getAttribute('aria-valuenow')))
    .toBeGreaterThan(before + 5);
});
