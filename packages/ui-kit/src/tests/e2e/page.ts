import { type Page } from '@playwright/test';

/**
 * Loads the fonts before a component mounts: a list that opens on mount takes
 * its place and scrolls by the sizes it has at that moment, which a fallback
 * font changes.
 */
export const loadFonts = (page: Page) =>
  page.evaluate(async () => {
    const loads: Promise<FontFace>[] = [];

    document.fonts.forEach((font) => {
      loads.push(font.load());
    });

    await Promise.all(loads);
  });

/**
 * Waits until the page has handled the last scroll or change of the layout.
 */
export const waitForFrames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })
  );
