import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  SelectPlacementPlayground,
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

test.describe('Select placement', () => {
  for (const isClipped of [false, true]) {
    test(`opens without a jump at the edge of the ${isClipped ? 'scroll container' : 'window'}`, async ({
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
              const node = document.querySelector<HTMLElement>('[role="list"]');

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
      expect(await button.boundingBox()).toEqual(initial);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      expect(await bounds.evaluate((node) => node.scrollTop)).toBe(0);

      await bounds.evaluate((node, scrollContainer) => {
        (scrollContainer ? node : window).scrollBy(0, 145);
      }, isClipped);
      await expect
        .poll(async () => {
          const trigger = await button.boundingBox();
          const menu = await list.boundingBox();

          return trigger && menu && Math.abs(menu.y - trigger.y);
        })
        .toBeLessThan(1);
      await list.getByText('Option 2').click();
      await expect(button).toHaveText('Option 2');
    });
  }
});
