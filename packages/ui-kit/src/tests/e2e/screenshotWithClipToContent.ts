import type { Page, PlaywrightWorkerOptions } from '@playwright/test';

import { DEFAULT_CROP_TO_CONTENT_SELECTOR } from './constants';
import { waitForScrollbars } from './waitForScrollbars';

export const screenshotWithClipToContent = async (
  page: Page,
  browserName: PlaywrightWorkerOptions['browserName'] | undefined = undefined
) => {
  await page.evaluate(() => document.fonts.ready);

  /**
   * getBoundingClientRect in webkit returns incorrect values, save timeout 500ms
   */
  if (browserName === 'webkit') {
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          setTimeout(resolve, 500);
        })
    );
  }

  const clip = await page.evaluate((selector) => {
    const size = { right: 0, bottom: 0, x: Infinity, y: Infinity };

    document.querySelectorAll(selector).forEach((node) => {
      const { x, y, right, bottom } = node.getBoundingClientRect();

      size.right = Math.max(size.right, right);
      size.bottom = Math.max(size.bottom, bottom);
      size.x = Math.min(size.x, x);
      size.y = Math.min(size.y, y);
    });

    return {
      x: size.x,
      y: size.y,
      width: Math.round(size.right - size.x),
      height: Math.round(size.bottom - size.y),
    };
  }, DEFAULT_CROP_TO_CONTENT_SELECTOR);

  const viewportSize = page.viewportSize() ?? { width: 0, height: 0 };

  /**
   * An empty page is a failed mount: its blank screenshot would become a baseline.
   */
  if (
    !isFinite(clip.x) ||
    !isFinite(clip.y) ||
    clip.width <= 0 ||
    clip.height <= 0
  ) {
    throw new Error(
      `Nothing to screenshot: "${DEFAULT_CROP_TO_CONTENT_SELECTOR}" has no content`
    );
  }

  await page.setViewportSize({
    width: Math.max(clip.x + clip.width, viewportSize.width),
    height: Math.max(clip.y + clip.height, viewportSize.height),
  });
  await waitForScrollbars(page);

  return page.screenshot({
    clip,
    fullPage: true,
    animations: 'disabled',
  });
};
