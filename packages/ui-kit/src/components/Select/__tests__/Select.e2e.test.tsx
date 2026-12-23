import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  SelectPlacementPlayground,
  SelectScrollablePlayground,
  SelectPlaygroundItem,
  SelectPlaygroundItemWithJsxOptions,
  type SelectTestProps,
} from './Select.e2e-playground';

export const combinations = multiCartesian<SelectTestProps>([
  {
    isDisabled: [true, false],
  },
  {
    isInvalid: [true, false],
  },
  {
    isDefaultOpen: [false],
  },
  {
    isDefaultOpen: [true],
    useHeightWrapper: [true],
  },
  {
    isDefaultOpen: [true],
    useHeightWrapper: [true],
    defaultValue: [{ value: 'option1', option: 'Option 1' }],
  },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('Select', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('Select with JSX options', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectPlaygroundItemWithJsxOptions
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

const expectOpenedUp = async (page: Page) => {
  const trigger = await page.getByRole('button').boundingBox();
  const menu = await page.locator('.select-popup').boundingBox();

  if (!trigger || !menu) {
    throw new Error('Select button or list is missing');
  }

  expect(menu.y).toBeLessThan(trigger.y);
  expect(menu.y + menu.height).toBeCloseTo(trigger.y + trigger.height, 0);
};

test.describe('Select placement', () => {
  for (const isClipped of [false, true]) {
    test(`keeps its opening side while scrolling the ${isClipped ? 'scroll container' : 'window'}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: isClipped ? 550 : 232 });
      await mount(
        <SelectPlacementPlayground
          appearance={appearance}
          isClipped={isClipped}
        />
      );
      await page.evaluate(async () => {
        await document.fonts.ready;
      });

      const button = page.getByRole('button');
      const list = page.getByRole('list');
      const bounds = page.getByTestId('bounds');
      const initial = await button.boundingBox();

      if (!initial) {
        throw new Error('Select button is missing');
      }

      /**
       * Record the first visible frame, before a late flip could hide a jump.
       */
      const firstFrame = page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            const read = () => {
              const node = document.querySelector<HTMLElement>('.select-popup');

              if (node && getComputedStyle(node).visibility === 'visible') {
                resolve(node.getBoundingClientRect().bottom);
              } else {
                requestAnimationFrame(read);
              }
            };

            requestAnimationFrame(read);
          })
      );

      await button.click();
      expect(await firstFrame).toBeCloseTo(initial.y + initial.height, 0);
      await expect(list).toBeFocused();
      await expect(page.locator('[data-orientation="vertical"]')).toBeHidden();
      expect(await button.boundingBox()).toEqual(initial);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      expect(await bounds.evaluate((node) => node.scrollTop)).toBe(0);

      const popup = page.locator('.select-popup');

      const expectAlignedEdge = async (edge: 'top' | 'bottom') => {
        const trigger = await button.evaluate(
          (node, side) => node.getBoundingClientRect()[side],
          edge
        );
        const menu = await popup.evaluate(
          (node, side) => node.getBoundingClientRect()[side],
          edge
        );

        expect(menu).toBeCloseTo(trigger, 0);
      };

      const scrollTo = async (position: number) => {
        await bounds.evaluate(
          async (node, args) => {
            (args.isClipped ? node : window).scrollTo(0, args.position);
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve())
              )
            );
          },
          { isClipped, position }
        );
      };

      await scrollTo(145);
      await expectAlignedEdge('bottom');
      expect((await button.boundingBox())?.y).toBeCloseTo(initial.y - 145, 0);

      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await button.click();
      await expect(list).toBeFocused();
      await expectAlignedEdge('top');

      await scrollTo(0);
      await expectAlignedEdge('top');
      expect(await button.boundingBox()).toEqual(initial);
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await button.click();
      await expect(list).toBeFocused();
      await expectAlignedEdge('bottom');
      await list.getByText('Option 2').click();
      await expect(button).toHaveText('Option 2');
    });

    test(`opens down and scrolls to the list that fits neither side of the ${isClipped ? 'scroll container' : 'window'}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: isClipped ? 550 : 232 });
      await mount(
        <SelectPlacementPlayground
          appearance={appearance}
          isClipped={isClipped}
          isScrollable
        />
      );
      const button = page.getByRole('button');
      const list = page.getByRole('list');
      const popup = page.locator('.select-popup');

      await button.click();
      await expect(list).toBeFocused();

      const trigger = await button.boundingBox();
      const menu = await popup.boundingBox();

      expect(menu?.y).toBeCloseTo(trigger?.y ?? NaN, 0);
      await expect(popup).toBeInViewport({ ratio: 1 });
      await list.getByText('Option 1', { exact: true }).click();
      await expect(button).toHaveText('Option 1');
    });
  }

  test('opens up from the button of a Select that is taller than it', async ({
    page,
    mount,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 232 });
    await mount(
      <SelectPlacementPlayground
        appearance={appearance}
        props={{ useHeightWrapper: true }}
      />
    );
    await page.getByRole('button').click();
    await expect(page.getByRole('list')).toBeFocused();
    await expectOpenedUp(page);
  });

  test('chooses the side when a hidden container shows an open list', async ({
    page,
    mount,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 232 });
    await mount(
      <SelectPlacementPlayground
        appearance={appearance}
        isHidden
        props={{ isDefaultOpen: true }}
      />
    );
    await page.getByTestId('bounds').evaluate((node) => {
      node.style.display = 'block';
    });
    await expect(page.getByRole('list')).toBeFocused();
    await expectOpenedUp(page);
  });
});

test('scrolls the options on a tap on the track', async ({
  page,
  mount,
  appearance,
  hasTouch,
}) => {
  test.skip(!hasTouch, 'Needs a touch screen');

  await mount(
    <SelectScrollablePlayground appearance={appearance} props={{}} />
  );
  const button = page.getByRole('button');

  await button.tap();

  const viewport = page.locator('[data-radix-scroll-area-viewport]');
  const track = page.locator('[data-orientation="vertical"]');
  const list = page.getByRole('list');

  await expect(track).toBeVisible();
  await track.tap({ position: { x: 4, y: 155 } });
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await expect(list).toBeFocused();
  await expect(button).toHaveText('Select option');

  /**
   * A tap on an option next to the track still selects the option.
   */
  const area = await viewport.boundingBox();
  const bar = await track.boundingBox();

  if (!area || !bar) {
    throw new Error('Scroll area is missing');
  }

  await page.touchscreen.tap(bar.x - 6, area.y + area.height / 2);
  await expect(list).toBeHidden();
  await expect(button).toHaveText(/^Option \d+$/);
});

test('scrolls long options with the kit scrollbar and the keyboard', async ({
  page,
  mount,
  appearance,
}) => {
  await mount(
    <SelectScrollablePlayground appearance={appearance} props={{}} />
  );
  const button = page.getByRole('button');

  await button.click();

  const viewport = page.locator('[data-radix-scroll-area-viewport]');
  const track = page.locator('[data-orientation="vertical"]');
  const list = page.getByRole('list');

  await expect(list).toBeFocused();
  await expect(track).toBeVisible();
  await expect(track).toHaveCSS('border-radius', '0px');
  await track.click({ position: { x: 3, y: 155 } });
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);

  /**
   * ArrowUp from the initial highlight wraps to the last option.
   */
  await page.keyboard.press('ArrowUp');
  const last = list.getByText('Option 30');

  await expect(last).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect(button).toHaveText('Option 30');
  await expect(list).toBeHidden();
});
