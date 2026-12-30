import React from 'react';
import { type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { runAndStopAnimations } from '@ui-kit/tests/e2e/runAndStopAnimations';
import { turnAnimationsOn } from '@ui-kit/tests/e2e/turnAnimationsOn';

import {
  ModalPlayground,
  SideModalPlayground,
} from './CoreModalAnimation.e2e-playground';

test.skip(
  ({ platform, appearance }) =>
    platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
  'The animation depends neither on the platform nor on the appearance'
);

const OVERLAY = '[data-crm-ui-kit-modal-overlay]';
const DIALOG = '[role="dialog"]';

const getBox = async (page: Page, selector: string) => {
  return (await page.locator(selector).boundingBox())!;
};

/**
 * Stops the animation of the element at the given time and returns its length.
 */
const stopAnimationAt = (page: Page, selector: string, time: number) => {
  return page.locator(selector).evaluate((element, currentTime) => {
    const [animation] = element.getAnimations();

    animation.pause();
    animation.currentTime = currentTime;

    return animation.effect?.getTiming().duration;
  }, time);
};

/**
 * A busy page starts the animation later than it shows the first frame.
 */
const stopAnimationBeforeStart = (page: Page, selector: string) => {
  return stopAnimationAt(page, selector, -1);
};

const TRANSPARENT = 'rgba(0, 0, 0, 0)';

const finishAnimation = (page: Page, selector: string) => {
  return page.locator(selector).evaluate((element) => {
    element.getAnimations().forEach((animation) => animation.finish());
  });
};

const openWindow = (page: Page) => {
  return page.getByRole('button', { name: 'Open window' }).click();
};

const closeWindow = (page: Page) => page.keyboard.press('Escape');

test.describe('SideModal animation', () => {
  test.beforeEach(async ({ mount, page }) => {
    await mount(<SideModalPlayground />);
    await turnAnimationsOn(page);
  });

  test('should slide in from the right edge and back', async ({ page }) => {
    const { width } = page.viewportSize()!;

    await runAndStopAnimations(page, () => openWindow(page));

    expect(await stopAnimationAt(page, OVERLAY, 0)).toBe(200);
    expect(await stopAnimationAt(page, DIALOG, 0)).toBe(300);
    expect((await getBox(page, DIALOG)).x).toBeGreaterThanOrEqual(width);

    /**
     * The field gets the focus while it is still outside of the screen. The
     * browser must not scroll the overlay to it.
     */
    await expect(page.getByLabel('Field')).toBeFocused();
    expect(
      await page.locator(OVERLAY).evaluate(({ scrollLeft }) => scrollLeft)
    ).toBe(0);

    await finishAnimation(page, OVERLAY);
    await finishAnimation(page, DIALOG);

    const { x: openX, width: panelWidth } = await getBox(page, DIALOG);

    expect(openX + panelWidth).toBe(width);

    await runAndStopAnimations(page, () => closeWindow(page));

    expect(await stopAnimationAt(page, OVERLAY, 0)).toBe(200);
    expect(await stopAnimationAt(page, DIALOG, 0)).toBe(300);
    expect((await getBox(page, DIALOG)).x).toBe(openX);

    await stopAnimationAt(page, DIALOG, 299);
    expect((await getBox(page, DIALOG)).x).toBeGreaterThan(
      width - panelWidth / 2
    );
  });

  test('should not be seen before the animation starts', async ({ page }) => {
    const { width } = page.viewportSize()!;

    await runAndStopAnimations(page, () => openWindow(page));
    await stopAnimationBeforeStart(page, OVERLAY);
    await stopAnimationBeforeStart(page, DIALOG);

    await expect(page.locator(OVERLAY)).toHaveCSS(
      'background-color',
      TRANSPARENT
    );
    expect((await getBox(page, DIALOG)).x).toBeGreaterThanOrEqual(width);
  });

  test('should not be seen again after the animation ends', async ({
    page,
  }) => {
    const { width } = page.viewportSize()!;

    await openWindow(page);
    await expect(page.locator(DIALOG)).toBeVisible();
    await runAndStopAnimations(page, () => closeWindow(page));
    await stopAnimationAt(page, OVERLAY, 200);
    await stopAnimationAt(page, DIALOG, 300);

    await expect(page.locator(OVERLAY)).toHaveCSS(
      'background-color',
      TRANSPARENT
    );
    expect((await getBox(page, DIALOG)).x).toBeGreaterThanOrEqual(width);
  });

  test('should stay mounted until the panel leaves', async ({ page }) => {
    await openWindow(page);
    await expect(page.locator(DIALOG)).toBeVisible();
    await runAndStopAnimations(page, () => closeWindow(page));

    await finishAnimation(page, OVERLAY);
    await page.waitForTimeout(100);
    await expect(page.locator(DIALOG)).toBeAttached();

    await finishAnimation(page, DIALOG);
    await expect(page.locator(DIALOG)).not.toBeAttached();
  });

  test('should not move with reduced motion', async ({ page }) => {
    const { width } = page.viewportSize()!;

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await runAndStopAnimations(page, () => openWindow(page));

    const { x, width: panelWidth } = await getBox(page, DIALOG);

    expect(x + panelWidth).toBe(width);

    await finishAnimation(page, OVERLAY);
    await runAndStopAnimations(page, () => closeWindow(page));

    await expect(page.locator(OVERLAY)).toBeAttached();
    await expect(page.locator(DIALOG)).toBeHidden();
  });
});

for (const [name, Playground] of [
  ['Modal', ModalPlayground],
  ['SideModal', SideModalPlayground],
] as const) {
  test(`${name} should leave nothing in memory after closing`, async ({
    mount,
    page,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Only Chromium counts the nodes');

    await mount(<Playground />);
    await turnAnimationsOn(page);

    const session = await page.context().newCDPSession(page);

    const countNodes = async () => {
      await session.send('HeapProfiler.collectGarbage');

      return (await session.send('Memory.getDOMCounters')).nodes;
    };

    const openAndClose = async (times: number) => {
      for (let i = 0; i < times; i++) {
        await openWindow(page);
        await expect(page.locator(DIALOG)).toBeVisible();
        await closeWindow(page);
        await expect(page.locator(OVERLAY)).not.toBeAttached();
      }
    };

    await openAndClose(3);

    const nodes = await countNodes();

    await openAndClose(10);

    expect(await countNodes()).toBeLessThan(nodes + 20);
  });
}

test('Modal should not show its overlay before the animation starts', async ({
  mount,
  page,
}) => {
  await mount(<ModalPlayground />);
  await turnAnimationsOn(page);
  await runAndStopAnimations(page, () => openWindow(page));
  await stopAnimationBeforeStart(page, OVERLAY);

  await expect(page.locator(OVERLAY)).toHaveCSS(
    'background-color',
    TRANSPARENT
  );
});

test('Modal should disappear at once and leave only the overlay fading', async ({
  mount,
  page,
}) => {
  await mount(<ModalPlayground />);
  await turnAnimationsOn(page);

  await runAndStopAnimations(page, () => openWindow(page));
  expect(await stopAnimationAt(page, OVERLAY, 0)).toBe(200);
  await expect(page.locator(DIALOG)).toBeVisible();
  await finishAnimation(page, OVERLAY);

  await runAndStopAnimations(page, () => closeWindow(page));
  expect(await stopAnimationAt(page, OVERLAY, 0)).toBe(200);
  await expect(page.locator(DIALOG)).toBeHidden();

  await finishAnimation(page, OVERLAY);
  await expect(page.locator(OVERLAY)).not.toBeAttached();
});

test('Modal should not show its overlay again after the animation ends', async ({
  mount,
  page,
}) => {
  await mount(<ModalPlayground />);
  await turnAnimationsOn(page);
  await openWindow(page);
  await expect(page.locator(DIALOG)).toBeVisible();
  await runAndStopAnimations(page, () => closeWindow(page));
  await stopAnimationAt(page, OVERLAY, 200);

  await expect(page.locator(OVERLAY)).toHaveCSS(
    'background-color',
    TRANSPARENT
  );
});
