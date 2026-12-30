import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

/**
 * Runs the action with the animations paused from their first frame. A handler
 * of `animationstart` is too late when the page is slow: the shorter animation
 * may be over by then.
 */
export const runAndStopAnimations = async (
  page: Page,
  action: () => Promise<void>
) => {
  await page.addStyleTag({
    content: '* { animation-play-state: paused !important; }',
  });
  await action();
  await expect
    .poll(() => {
      return page.evaluate(() => {
        const animations = document.getAnimations();

        return (
          animations.length > 0 &&
          animations.every(({ playState }) => playState === 'paused')
        );
      });
    })
    .toBe(true);
};
