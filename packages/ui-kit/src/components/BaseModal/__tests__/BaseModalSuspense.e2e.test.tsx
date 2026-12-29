import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { turnAnimationsOn } from '@ui-kit/tests/e2e/turnAnimationsOn';

import { SuspensePlayground } from './BaseModalSuspense.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The behaviour depends neither on the platform nor on the appearance'
);

const getOpener = (page: Page) => {
  return page.getByRole('button', { name: 'Open window' });
};

const getDialog = (page: Page, name: string) => {
  return page.getByRole('dialog', { name, exact: true });
};

/**
 * Clicks the button, delivers the code after `loadingTime` and returns the
 * opacity of every overlay in every frame.
 */
const recordFrames = (page: Page, loadingTime: number) => {
  return page.evaluate((delay) => {
    return new Promise<number[][]>((resolve) => {
      const frames: number[][] = [];
      const startedAt = performance.now();

      const record = () => {
        const overlays = document.querySelectorAll(
          '[data-crm-ui-kit-modal-overlay]'
        );

        frames.push(
          [...overlays].map((overlay) => {
            const { backgroundColor } = getComputedStyle(overlay);
            const [, , , alpha = 1] = backgroundColor.match(/[\d.]+/g)!;

            return Number(alpha);
          })
        );

        if (performance.now() - startedAt < delay + 700) {
          requestAnimationFrame(record);
        } else {
          resolve(frames);
        }
      };

      document.querySelector('button')!.click();
      setTimeout(() => window.finishLoading(), delay);
      requestAnimationFrame(record);
    });
  }, loadingTime);
};

for (const kind of ['center', 'side'] as const) {
  test.describe(`BaseModal.Suspense: ${kind} window`, () => {
    test.beforeEach(async ({ mount }) => {
      await mount(<SuspensePlayground kind={kind} />);
    });

    /**
     * 80 ms is less than the overlay takes to fade in, 260 ms is more.
     */
    for (const loadingTime of [80, 260]) {
      test(`should show one overlay without a blink when the code takes ${loadingTime} ms`, async ({
        page,
      }) => {
        await turnAnimationsOn(page);

        const frames = await recordFrames(page, loadingTime);

        await expect(page.getByLabel('Field')).toBeFocused();
        expect(frames.every((overlays) => overlays.length === 1)).toBe(true);

        const opacities = frames.map(([opacity]) => opacity);
        const sortedOpacities = [...opacities].sort((a, b) => a - b);

        expect(opacities).toEqual(sortedOpacities);
        expect(opacities[opacities.length - 1]).toBe(0.4);
      });
    }

    test('should return the focus to the button after the loaded window', async ({
      page,
    }) => {
      await getOpener(page).click();
      await expect(getDialog(page, 'Loading')).toBeFocused();
      await page.evaluate(() => window.finishLoading());
      await expect(page.getByLabel('Field')).toBeFocused();
      await page.keyboard.press('Escape');

      await expect(getDialog(page, 'Window')).toBeHidden();
      await expect(getOpener(page)).toBeFocused();
    });

    test('should not open the window after the loading is interrupted', async ({
      page,
    }) => {
      await getOpener(page).click();
      await expect(getDialog(page, 'Loading')).toBeFocused();
      await page.mouse.click(5, 300);
      await expect(getDialog(page, 'Loading')).toBeHidden();
      await expect(getOpener(page)).toBeFocused();

      await page.evaluate(() => window.finishLoading());
      await page.waitForTimeout(100);

      await expect(getDialog(page, 'Window')).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });
  });
}
