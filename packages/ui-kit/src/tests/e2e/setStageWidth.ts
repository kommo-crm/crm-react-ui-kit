import { type Page } from '@playwright/test';

/**
 * The lowest `ModalStage`. The screenshot makes the screen as high as the whole
 * playground, so the overlay covers exactly it.
 */
const SCREEN_HEIGHT = 400;

/**
 * Makes the screen as wide as the screenshot of a modal has to be.
 */
export const setStageWidth = (page: Page, width = 640) => {
  return page.setViewportSize({ width, height: SCREEN_HEIGHT });
};
