import type {Locator, Page} from '@playwright/test';

/** Send movement through Chromium's touch input path rather than calling React handlers. */
export async function swipeMarketSelector(page: Page, selector: Locator, dx: number, dy = 0, options: {cancel?: boolean; beforeRelease?: () => Promise<void>} = {}) {
  const box = await selector.boundingBox();
  if (!box) throw new Error('Market selector is not visible');
  const x = Math.round(box.x + box.width * (dx < 0 ? 0.82 : dx > 0 ? 0.18 : 0.5));
  const y = Math.round(box.y + box.height / 2);
  const session = await page.context().newCDPSession(page);
  try {
    await session.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x, y}]});
    for (let step = 1; step <= 8; step++) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{x: Math.round(x + dx * step / 8), y: Math.round(y + dy * step / 8)}],
      });
    }
    await options.beforeRelease?.();
  } finally {
    await session.send('Input.dispatchTouchEvent', {type: options.cancel ? 'touchCancel' : 'touchEnd', touchPoints: []});
    await session.detach();
  }
}
