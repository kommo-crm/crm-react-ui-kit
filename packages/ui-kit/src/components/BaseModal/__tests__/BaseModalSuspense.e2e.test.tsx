import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { runAndStopAnimations } from '@ui-kit/tests/e2e/runAndStopAnimations';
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

declare global {
  interface Window {
    opacities: number[][];
  }
}

const finishLoading = (page: Page) => {
  return page.evaluate(() => window.finishLoading());
};

const openLoadedWindow = async (page: Page) => {
  await getOpener(page).click();
  await expect(getDialog(page, 'Loading')).toBeFocused();
  await finishLoading(page);
  await expect(page.getByLabel('Field')).toBeFocused();
};

const getSum = (values: number[]) => {
  return values.reduce((sum, value) => sum + value, 0);
};

/**
 * Runs the action, waits for the window and returns the opacity of every overlay
 * in every frame until the sum of them is `opacity`.
 */
const recordFrames = async (
  page: Page,
  opacity: number,
  action: () => Promise<void>
) => {
  await page.evaluate(() => {
    window.opacities = [];

    const record = () => {
      const overlays = document.querySelectorAll(
        '[data-crm-ui-kit-modal-overlay]'
      );

      window.opacities.push(
        [...overlays].map((overlay) => {
          const { backgroundColor } = getComputedStyle(overlay);
          const [, , , alpha = 1] = backgroundColor.match(/[\d.]+/g)!;

          return Number(alpha);
        })
      );
      requestAnimationFrame(record);
    };

    record();
  });
  await action();
  await expect(page.getByLabel('Field')).toBeFocused();
  await page.waitForTimeout(300);

  const getFrames = () => page.evaluate(() => window.opacities);

  await expect
    .poll(async () => getSum((await getFrames()).slice(-1)[0]))
    .toBe(opacity);

  return getFrames();
};

/**
 * Clicks the button and delivers the code after `loadingTime`.
 */
const openAndLoad = (page: Page, loadingTime: number) => {
  return page.evaluate((delay) => {
    document.querySelector('button')!.click();
    setTimeout(() => window.finishLoading(), delay);
  }, loadingTime);
};

/**
 * Opens the loader, one more window above it, and delivers the code when both
 * overlays have faded in.
 */
const loadUnderCover = async (page: Page) => {
  const overlays = page.locator('[data-crm-ui-kit-modal-overlay]');

  await getOpener(page).click();
  await expect(getDialog(page, 'Loading')).toBeFocused();
  await page.evaluate(() => window.openCover());
  await expect(getDialog(page, 'Cover')).toBeFocused();
  await expect(overlays.first()).toHaveCSS('background-color', /0\.4\)$/);
  await expect(overlays.last()).toHaveCSS('background-color', /0\.4\)$/);
  await finishLoading(page);
};

/**
 * The dimming of the page only grows.
 */
const expectNoBlink = (frames: number[][]) => {
  const sums = frames.map(getSum);

  expect(sums).toEqual([...sums].sort((a, b) => a - b));
};

/**
 * Presses Escape and clicks the button in the middle of the exit animation,
 * which takes 200 ms.
 */
const closeAndReopen = (page: Page) => {
  return page.evaluate(async () => {
    document.activeElement!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    document.querySelector('button')!.click();
  });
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

        const frames = await recordFrames(page, 0.4, () =>
          openAndLoad(page, loadingTime)
        );

        expect(frames.every((overlays) => overlays.length < 2)).toBe(true);
        expectNoBlink(frames);
      });
    }

    test('should raise the overlay above the window that has covered it without a blink', async ({
      page,
    }) => {
      await turnAnimationsOn(page);

      const frames = await recordFrames(page, 0.8, () => loadUnderCover(page));

      expectNoBlink(frames);

      await page.mouse.click(5, 300);

      await expect(getDialog(page, 'Window')).toBeHidden();
      await expect(getDialog(page, 'Cover')).toBeVisible();
    });

    test('should fade in again after the loading is interrupted', async ({
      page,
    }) => {
      const overlay = page.locator('[data-crm-ui-kit-modal-overlay]');

      await turnAnimationsOn(page);
      await getOpener(page).click();
      await expect(overlay).toHaveCSS('background-color', /0\.4\)$/);
      await page.keyboard.press('Escape');
      await expect(overlay).not.toBeAttached();

      const frames = await recordFrames(page, 0.4, () =>
        openAndLoad(page, 260)
      );

      const firstFrame = frames.find((overlays) => overlays.length > 0)!;

      expect(getSum(firstFrame)).toBeLessThan(0.4);
      expectNoBlink(frames);
    });

    test('should not blink when the loader is opened again while it closes', async ({
      page,
    }) => {
      const overlay = page.locator('[data-crm-ui-kit-modal-overlay]');

      await turnAnimationsOn(page);
      await getOpener(page).click();
      await expect(getDialog(page, 'Loading')).toBeFocused();
      await closeAndReopen(page);
      await expect(getDialog(page, 'Loading')).toBeFocused();
      await expect(overlay).toHaveCSS('background-color', /0\.4\)$/);

      const frames = await recordFrames(page, 0.4, () => finishLoading(page));

      expect(new Set(frames.map(getSum))).toEqual(new Set([0.4]));
    });

    test('should play the exit animation of the loaded window', async ({
      page,
    }) => {
      const overlay = page.locator('[data-crm-ui-kit-modal-overlay]');

      await turnAnimationsOn(page);
      await openLoadedWindow(page);
      await runAndStopAnimations(page, () => page.keyboard.press('Escape'));

      await expect(overlay).toHaveAttribute('data-state', 'closed');
      expect(
        await overlay.evaluate((element) => element.getAnimations().length)
      ).toBe(1);
    });

    test('should focus the loaded window that is opened again while it closes', async ({
      page,
    }) => {
      await turnAnimationsOn(page);
      await openLoadedWindow(page);

      await closeAndReopen(page);

      await expect(
        getDialog(page, 'Window').and(page.locator(':focus-within'))
      ).toBeVisible();
    });

    test('should return the focus to the button after the loaded window', async ({
      page,
    }) => {
      await openLoadedWindow(page);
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

      await finishLoading(page);
      await page.waitForTimeout(100);

      await expect(getDialog(page, 'Window')).toBeHidden();
      await expect(page.locator('body')).toHaveCSS('overflow', 'visible');
    });
  });
}

/**
 * Waits until the only spinner on the page turns and returns the time of its
 * start.
 */
const getSpinnerStart = async (page: Page) => {
  let start: CSSNumberish | null = null;

  await expect(async () => {
    start = await page.evaluate(() => {
      const spinner = document.getAnimations().find(({ effect }) => {
        return effect!.getComputedTiming().endTime === Infinity;
      });

      return spinner?.playState === 'running' ? spinner.startTime : null;
    });

    expect(start).not.toBeNull();
  }).toPass({ timeout: 5000 });

  return Number(start);
};

test('BaseModal.Suspense: should not start the spinner over when the window that has data to load covers another one', async ({
  mount,
  page,
}) => {
  await mount(<SuspensePlayground kind="loading" />);
  await turnAnimationsOn(page);
  await getOpener(page).click();
  await expect(page.locator('[data-crm-ui-kit-modal-overlay]')).toHaveCSS(
    'background-color',
    /0\.4\)$/
  );

  const start = await getSpinnerStart(page);

  await page.evaluate(() => window.openCover());
  await expect(getDialog(page, 'Cover')).toBeFocused();
  await finishLoading(page);
  await expect(getDialog(page, 'Window')).toBeFocused();

  expect(await getSpinnerStart(page)).toBeCloseTo(start, 0);
});

test('BaseModal.Suspense: should play the animations inside the window that covers another one', async ({
  mount,
  page,
}) => {
  await mount(<SuspensePlayground kind="spinner" />);
  await turnAnimationsOn(page);
  await loadUnderCover(page);
  await expect(getDialog(page, 'Window')).toBeFocused();

  expect(await getSpinnerStart(page)).toBeGreaterThan(0);
});
