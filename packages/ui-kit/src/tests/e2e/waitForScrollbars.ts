import type { Page } from '@playwright/test';

/**
 * `ScrollArea` measures itself again a few frames after the screen changes its
 * size. Until then it may show a scrollbar that is no longer needed or a thumb
 * of the previous size.
 */
export const waitForScrollbars = (page: Page) => {
  return page.waitForFunction((screenHeight) => {
    /**
     * WebKit tells the page about the new size with a delay.
     */
    if (Math.abs(window.innerHeight - screenHeight) >= 1) {
      return false;
    }

    /**
     * The minimum thumb size Radix applies in getThumbSize.
     */
    const minThumbSize = 18;
    const maxThumbError = 1;

    const viewports = document.querySelectorAll<HTMLElement>(
      '[data-type="auto"] > [data-radix-scroll-area-viewport]'
    );

    return [...viewports].every(
      ({ offsetHeight, scrollHeight, parentElement }) => {
        const scrollbar = parentElement!.querySelector<HTMLElement>(
          ':scope > [data-orientation="vertical"]'
        )!;
        const isShown = scrollbar.dataset.state === 'visible';
        const hasOverflow = scrollHeight > offsetHeight;

        /**
         * With `isScrollbarHidden` there is nothing to draw.
         */
        if (!hasOverflow || !scrollbar.offsetHeight) {
          return isShown === hasOverflow;
        }

        const thumb = scrollbar.firstElementChild as HTMLElement;
        const { paddingTop, paddingBottom } = getComputedStyle(scrollbar);
        const trackSize =
          scrollbar.clientHeight -
          parseFloat(paddingTop) -
          parseFloat(paddingBottom);
        const thumbSize = Math.max(
          (trackSize * offsetHeight) / scrollHeight,
          minThumbSize
        );

        return (
          isShown && Math.abs(thumb.offsetHeight - thumbSize) <= maxThumbError
        );
      }
    );
  }, page.viewportSize()!.height);
};
