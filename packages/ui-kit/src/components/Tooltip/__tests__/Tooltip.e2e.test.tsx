import React from 'react';

import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  TooltipCoveredPlayground,
  TooltipCustomClassPlayground,
  TooltipInContextMenuPlayground,
  TooltipInModalPlayground,
  TooltipLongWordPlayground,
  TooltipPlaygroundItem,
  TooltipScreenEdgePlayground,
  TooltipScrollPlayground,
  TooltipSidePlaygroundItem,
  TooltipTouchPairPlayground,
  TooltipTouchPlayground,
  type TooltipPlaygroundProps,
} from './Tooltip.e2e-playground';
import {
  COVER_TEST_ID,
  CUSTOM_ARROW_BORDER_CLASS_NAME,
  CUSTOM_ARROW_CLASS_NAME,
  STAGE_TEST_ID,
} from './Tooltip.e2e-constants';

const VISIBLE_CONTENT_SELECTOR = '[data-radix-popper-content-wrapper] > *';
const WRAPPER_SELECTOR = '[data-radix-popper-content-wrapper]';

/**
 * Radix parks the wrapper at translate(0, -200%) until floating-ui positions
 * it (@radix-ui/react-popper). Browsers re-serialise the value, so match the
 * offset rather than the whole string.
 */
const PARKED_TRANSFORM_MARKER = '-200%';

const waitForTooltipPositioned = async (page: Page) => {
  await expect(page.locator(VISIBLE_CONTENT_SELECTOR)).toBeVisible();

  await expect
    .poll(async () => {
      const transform = await page
        .locator(WRAPPER_SELECTOR)
        .evaluate((node: HTMLElement) => node.style.transform);

      return transform.includes(PARKED_TRANSFORM_MARKER);
    })
    .toBe(false);
};

export const combinations = multiCartesian<TooltipPlaygroundProps>([
  {
    corner: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
    content: ['short', 'long'],
  },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('Tooltip', () => {
    test(label, async ({ mount, page, appearance, getSnapshotFileName }) => {
      await mount(
        <TooltipPlaygroundItem appearance={appearance} props={props} />
      );

      await waitForTooltipPositioned(page);
      await page.evaluate(() => document.fonts.ready);

      /**
       * The tooltip is portalled outside #root, so the content-clipped
       * fixture would crop it away.
       */
      expect(await page.screenshot({ animations: 'disabled' })).toMatchSnapshot(
        getSnapshotFileName(),
        { threshold: 0.02 }
      );
    });
  });
}

const CORNERS: TooltipPlaygroundProps['corner'][] = [
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
];

for (const corner of CORNERS) {
  test.describe(`Tooltip near ${corner} corner`, () => {
    test('stays inside the collision boundary', async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <TooltipPlaygroundItem
          appearance={appearance}
          props={{ corner, content: 'long' }}
        />
      );

      await waitForTooltipPositioned(page);

      const stage = await page.getByTestId(STAGE_TEST_ID).boundingBox();
      const box = await page.locator(VISIBLE_CONTENT_SELECTOR).boundingBox();

      expect(stage, 'stage has no bounding box').not.toBeNull();
      expect(box, 'tooltip content has no bounding box').not.toBeNull();

      expect(
        box!.x,
        'tooltip left edge is outside the stage'
      ).toBeGreaterThanOrEqual(stage!.x);
      expect(
        box!.y,
        'tooltip top edge is outside the stage'
      ).toBeGreaterThanOrEqual(stage!.y);
      expect(
        box!.x + box!.width,
        'tooltip right edge is outside the stage'
      ).toBeLessThanOrEqual(stage!.x + stage!.width);
      expect(
        box!.y + box!.height,
        'tooltip bottom edge is outside the stage'
      ).toBeLessThanOrEqual(stage!.y + stage!.height);
    });

    test('popup shifts while the arrow stays over the trigger', async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <TooltipPlaygroundItem
          appearance={appearance}
          props={{ corner, content: 'short' }}
        />
      );

      const arrow = page
        .locator('[data-radix-popper-content-wrapper] svg')
        .first();

      await waitForTooltipPositioned(page);
      await expect(arrow).toBeVisible();

      const arrowBox = await arrow.boundingBox();
      const triggerBox = await page.getByRole('button').boundingBox();

      expect(arrowBox, 'arrow has no bounding box').not.toBeNull();
      expect(triggerBox, 'trigger has no bounding box').not.toBeNull();

      const arrowCenter = arrowBox!.x + arrowBox!.width / 2;

      expect(
        arrowCenter,
        'arrow center is left of the trigger'
      ).toBeGreaterThanOrEqual(triggerBox!.x);
      expect(
        arrowCenter,
        'arrow center is right of the trigger'
      ).toBeLessThanOrEqual(triggerBox!.x + triggerBox!.width);
    });
  });
}

test.describe('Tooltip touch', () => {
  test('first tap shows the tooltip, second tap activates the trigger', async ({
    mount,
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'Touch devices only');

    await mount(<TooltipTouchPlayground />);

    const trigger = page.getByRole('button', { name: 'Trigger' });
    const clickCount = page.locator('output');
    const content = page.locator(VISIBLE_CONTENT_SELECTOR);

    await trigger.tap();

    await expect(content).toBeVisible();
    await expect(clickCount).toHaveText('0');

    await trigger.tap();

    await expect(clickCount).toHaveText('1');
    await expect(content).toBeHidden();
  });

  test('tap on the content keeps the tooltip open', async ({
    mount,
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'Touch devices only');

    await mount(<TooltipTouchPlayground />);

    const content = page.locator(VISIBLE_CONTENT_SELECTOR);

    await page.getByRole('button', { name: 'Trigger' }).tap();
    await expect(content).toBeVisible();

    await content.tap();

    await expect(page.locator('body')).toBeFocused();
    await expect(content).toBeVisible();
  });

  test('tap on another trigger closes the open tooltip', async ({
    mount,
    page,
    hasTouch,
  }) => {
    test.skip(!hasTouch, 'Touch devices only');

    await mount(<TooltipTouchPairPlayground />);

    /**
     * One visually hidden `role="tooltip"` copy per open tooltip
     */
    const tooltips = page.getByRole('tooltip');

    await page.getByRole('button', { name: 'First' }).tap();
    await expect(tooltips).toHaveText(['First tooltip']);

    await page.getByRole('button', { name: 'Second' }).tap();
    await expect(tooltips).toHaveText(['Second tooltip']);
  });
});

const getBox = async (locator: Locator) => {
  const box = await locator.boundingBox();

  expect(box, 'element has no bounding box').not.toBeNull();

  return box!;
};

const getCenter = ({
  x,
  y,
  width,
  height,
}: Awaited<ReturnType<typeof getBox>>) => ({
  x: x + width / 2,
  y: y + height / 2,
});

/**
 * Whether the corners and the center of the content lie above everything else.
 */
const isOnTop = (content: Locator) =>
  content.evaluate((node) => {
    const { left, top, right, bottom } = node.getBoundingClientRect();
    /**
     * Rounded corners do not belong to the element.
     */
    const inset = 3;

    return [
      [left + inset, top + inset],
      [right - inset, top + inset],
      [left + inset, bottom - inset],
      [right - inset, bottom - inset],
      [(left + right) / 2, (top + bottom) / 2],
    ].every(([x, y]) => node.contains(document.elementFromPoint(x, y)));
  });

/**
 * Radix handles Escape only after the effects that follow the opening. A key
 * sent in the same frame goes to the modal.
 */
const waitForEscapeListener = async (page: Page) => {
  await waitForTooltipPositioned(page);
  await page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(resolve);
        });
      })
  );
};

const SIDES = ['top', 'right', 'bottom', 'left'] as const;

const OPPOSITE_SIDES = {
  top: 'bottom',
  right: 'left',
  bottom: 'top',
  left: 'right',
} as const;

/**
 * Offset of 2px and the arrow, which is 5px high.
 */
const CONTENT_GAP_PX = 7;

test.describe('Tooltip Side', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'The position has no platform-specific styles'
  );

  for (const side of SIDES) {
    test(side, async ({ mount, page, appearance, getSnapshotFileName }) => {
      await mount(
        <TooltipSidePlaygroundItem appearance={appearance} props={{ side }} />
      );

      await waitForTooltipPositioned(page);
      await page.evaluate(() => document.fonts.ready);

      const content = page.locator(VISIBLE_CONTENT_SELECTOR);
      const arrow = content.locator('svg').last();

      await expect(content).toHaveAttribute('data-side', side);

      const contentBox = await getBox(content);
      const arrowCenter = getCenter(await getBox(arrow));
      const triggerBox = await getBox(page.getByRole('button'));
      const triggerCenter = getCenter(triggerBox);
      const gaps = {
        top: triggerBox.y - contentBox.y - contentBox.height,
        right: contentBox.x - triggerBox.x - triggerBox.width,
        bottom: contentBox.y - triggerBox.y - triggerBox.height,
        left: triggerBox.x - contentBox.x - contentBox.width,
      };
      const axis = side === 'top' || side === 'bottom' ? 'x' : 'y';

      expect(Math.abs(gaps[side] - CONTENT_GAP_PX)).toBeLessThanOrEqual(1);
      expect(
        Math.abs(getCenter(contentBox)[axis] - triggerCenter[axis])
      ).toBeLessThanOrEqual(1);
      expect(
        Math.abs(arrowCenter[axis] - triggerCenter[axis])
      ).toBeLessThanOrEqual(1);

      expect(await page.screenshot({ animations: 'disabled' })).toMatchSnapshot(
        getSnapshotFileName(),
        { threshold: 0.02 }
      );
    });
  }
});

test.describe('Tooltip Behaviour', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Pointer and keyboard of a desktop'
  );

  for (const side of SIDES) {
    test(`opens on the opposite side at the ${side} edge of the screen`, async ({
      mount,
      page,
    }) => {
      await mount(<TooltipScreenEdgePlayground side={side} />);
      await waitForTooltipPositioned(page);

      const content = page.locator(VISIBLE_CONTENT_SELECTOR);

      await expect(content).toHaveAttribute('data-side', OPPOSITE_SIDES[side]);
      await expect(content).toBeInViewport({ ratio: 1 });
    });
  }

  test('is above a panel with z-index 9999998', async ({ mount, page }) => {
    await mount(<TooltipCoveredPlayground isLow={false} />);
    await waitForTooltipPositioned(page);

    await expect(page.locator(WRAPPER_SELECTOR)).toHaveCSS(
      'z-index',
      '2147483647'
    );
    expect(await isOnTop(page.locator(VISIBLE_CONTENT_SELECTOR))).toBe(true);
  });

  test('goes under the panel with a lower z-index in the theme', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipCoveredPlayground isLow />);
    await waitForTooltipPositioned(page);

    await expect(page.locator(WRAPPER_SELECTOR)).toHaveCSS('z-index', '999');
    await expect(page.getByTestId(COVER_TEST_ID)).toBeVisible();
    expect(await isOnTop(page.locator(VISIBLE_CONTENT_SELECTOR))).toBe(false);
  });

  test('is above the context menu that holds its trigger', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipInContextMenuPlayground />);

    const menu = page.getByRole('menu');

    await expect(menu).toBeVisible();
    await page.getByText('Archive').hover();

    const content = page.locator(VISIBLE_CONTENT_SELECTOR, {
      hasText: 'Tooltip',
    });

    await expect(content).toBeVisible();
    await expect.poll(() => isOnTop(content)).toBe(true);

    const contentBox = await getBox(content);
    const menuBox = await getBox(menu);

    expect(contentBox.y, 'the tooltip does not overlap the menu').toBeLessThan(
      menuBox.y + menuBox.height
    );
    await expect(menu).toBeVisible();
  });

  test('click on the tooltip does not select the menu item that holds its trigger', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipInContextMenuPlayground />);

    const menu = page.getByRole('menu');
    const content = page.locator(VISIBLE_CONTENT_SELECTOR, {
      hasText: 'Tooltip',
    });

    await page.getByText('Archive').hover();
    await expect(content).toBeVisible();
    await content.click();

    /**
     * A selected item closes the menu in the same task as the click.
     */
    await expect(menu).toBeVisible();
    await expect(content).toBeVisible();

    await page.getByText('Archive').click();
    await expect(menu).toBeHidden();
  });

  test('Escape inside a modal closes the tooltip first', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipInModalPlayground />);

    const dialog = page.getByRole('dialog');
    const content = page.locator(VISIBLE_CONTENT_SELECTOR);

    await page.getByRole('button', { name: 'Trigger' }).hover();
    await waitForEscapeListener(page);

    await page.keyboard.press('Escape');
    await expect(content).toBeHidden();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  for (const isFocused of [false, true]) {
    test(`click on the tooltip inside a modal keeps both open, focus on the trigger: ${isFocused}`, async ({
      mount,
      page,
    }) => {
      await mount(<TooltipInModalPlayground />);

      const dialog = page.getByRole('dialog');
      const trigger = page.getByRole('button', { name: 'Trigger' });
      const content = page.locator(VISIBLE_CONTENT_SELECTOR);

      await expect(trigger).toBeVisible();

      if (isFocused) {
        await trigger.focus();
        await expect(trigger).toBeFocused();
      } else {
        await trigger.evaluate((node) => node.blur());
      }

      await trigger.hover();
      await waitForTooltipPositioned(page);

      await content.click();
      await page.evaluate(
        () => new Promise((resolve) => setTimeout(resolve, 100))
      );

      await expect(content).toBeVisible();
      await expect(dialog).toBeVisible();

      await page.mouse.move(0, 0);
      await page.mouse.move(5, 5);
      await expect(content).toBeHidden();
      await expect(dialog).toBeVisible();
    });
  }

  test('scroll closes the tooltip and calls onOpenChange(false)', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipScrollPlayground />);

    const content = page.locator(VISIBLE_CONTENT_SELECTOR);

    await page.getByRole('button', { name: 'Trigger' }).hover();
    await expect(content).toBeVisible();
    await expect(page.locator('output')).toHaveText('true');

    await page.evaluate(() => window.scrollBy(0, 40));

    await expect(page.locator('output')).toHaveText('true, false');
    await expect(content).toBeHidden();
  });

  test('scroll calls onOpenChange(false) and leaves a controlled tooltip open', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipScrollPlayground isOpen />);
    await waitForTooltipPositioned(page);

    await expect(page.locator('output')).toHaveText('');
    await page.evaluate(() => window.scrollBy(0, 40));

    await expect(page.locator('output')).toHaveText('false');
    await expect(page.locator(VISIBLE_CONTENT_SELECTOR)).toBeVisible();
  });

  test('wraps a long word within 240px of text', async ({ mount, page }) => {
    await mount(<TooltipLongWordPlayground />);
    await waitForTooltipPositioned(page);

    const sizes = await page
      .locator(VISIBLE_CONTENT_SELECTOR)
      .evaluate((node) => ({
        width: parseFloat(getComputedStyle(node).width),
        height: parseFloat(getComputedStyle(node).height),
        overflow: node.scrollWidth - node.clientWidth,
      }));

    expect(sizes.width).toBeLessThanOrEqual(240);
    expect(sizes.height, 'the word takes one line').toBeGreaterThan(15);
    expect(sizes.overflow).toBe(0);
  });

  test('a single class overrides the styles of the content and the arrow', async ({
    mount,
    page,
  }) => {
    await mount(<TooltipCustomClassPlayground />);
    await waitForTooltipPositioned(page);

    await expect(page.locator(VISIBLE_CONTENT_SELECTOR)).toHaveCSS(
      'padding-top',
      '20px'
    );
    await expect(page.locator(`.${CUSTOM_ARROW_CLASS_NAME}`)).toHaveCSS(
      'fill',
      'rgb(1, 2, 3)'
    );
    await expect(page.locator(`.${CUSTOM_ARROW_BORDER_CLASS_NAME}`)).toHaveCSS(
      'fill',
      'rgb(4, 5, 6)'
    );
  });
});
