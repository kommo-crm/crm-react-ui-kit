import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import {
  CONSUMER_TOP,
  LIST_CLASS_NAME,
  SELECT_CLASS_NAME,
  type SelectListScenario,
  VIEWPORT_HEIGHT,
} from './SelectList.e2e-constants';
import { SelectListPlaygroundItem } from './SelectList.e2e-playground';

const SNAPSHOT_SCENARIOS: SelectListScenario[] = [
  'scrolled',
  'consumerTopAtViewportBottom',
  'moreSpaceBelow',
  'modalBodyBottom',
  'longContent',
  'narrowParent',
];

/**
 * Cases where the Select stands at the bottom edge of the page.
 */
const SHORT_VIEWPORT_SCENARIOS: SelectListScenario[] = [
  'consumerTopAtViewportBottom',
  'moreSpaceBelow',
  'pageBottom',
  'pageBottomWithoutFlip',
];

const setShortViewport = async (page: Page, scenario: SelectListScenario) => {
  const viewportSize = page.viewportSize();

  if (viewportSize && SHORT_VIEWPORT_SCENARIOS.includes(scenario)) {
    await page.setViewportSize({
      width: viewportSize.width,
      height: VIEWPORT_HEIGHT,
    });
  }
};

/**
 * Waits until floating-ui has chosen the side and the page has scrolled.
 */
const waitForPlacement = (page: Page) => {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })
  );
};

const getRects = (page: Page) => {
  return page.evaluate(
    ([selectClassName, listClassName]) => {
      const select = document.querySelector(`.${selectClassName}`);
      const box = document.querySelector<HTMLElement>(`.${listClassName}`);

      if (!select || !box) {
        throw new Error('The Select or its list is not rendered');
      }

      const selectRect = select.getBoundingClientRect();
      const boxRect = box.getBoundingClientRect();
      const body = select.closest<HTMLElement>('[style*="overflow"]');

      return {
        select: { top: selectRect.top, bottom: selectRect.bottom },
        box: {
          top: boxRect.top,
          bottom: boxRect.bottom,
          height: boxRect.height,
        },
        body: body ? body.getBoundingClientRect().bottom : null,
        style: { top: box.style.top, bottom: box.style.bottom },
        scrollY: window.scrollY,
        isListFocused: document.activeElement?.tagName === 'UL',
      };
    },
    [SELECT_CLASS_NAME, LIST_CLASS_NAME]
  );
};

test.describe('Select List', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The list has no platform-specific styles'
  );

  for (const scenario of SNAPSHOT_SCENARIOS) {
    test(
      scenario,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setShortViewport(page, scenario);
        await mount(
          <SelectListPlaygroundItem
            appearance={appearance}
            props={{ scenario }}
          />
        );
        await waitForPlacement(page);
        await expectScreenshotClippedToContent();
      }
    );
  }
});

test.describe('Select List Measurements', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The placement does not depend on the platform'
  );

  test('mirrors the top of a consumer class when it flips', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'consumerTopAtViewportBottom');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'consumerTopAtViewportBottom' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style).toEqual({ top: 'auto', bottom: `${CONSUMER_TOP}px` });
    expect(rects.box.height).toBeGreaterThan(100);
    expect(rects.box.bottom).toBeCloseTo(rects.select.bottom - CONSUMER_TOP, 0);
  });

  test('flips above with the focus on the options and the page in place', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'pageBottom');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pageBottom' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style.top).toBe('auto');
    expect(rects.isListFocused).toBe(true);
    expect(rects.scrollY).toBe(0);
  });

  test('opens below when there is more space below', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'moreSpaceBelow');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'moreSpaceBelow' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style).toEqual({ top: '', bottom: '' });
    expect(rects.box.top).toBeCloseTo(rects.select.top, 0);
  });

  test('flips inside the scrollable body of a modal', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'modalBodyBottom');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'modalBodyBottom' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style.top).toBe('auto');
    expect(rects.body).not.toBeNull();
    expect(rects.box.bottom).toBeLessThanOrEqual(rects.body ?? 0);
  });

  test('stays below and scrolls the page to the list without avoidCollisions', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'pageBottomWithoutFlip');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pageBottomWithoutFlip' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style).toEqual({ top: '', bottom: '' });
    expect(rects.box.top).toBeCloseTo(rects.select.top, 0);
    expect(rects.scrollY).toBeGreaterThan(0);
    expect(rects.box.bottom).toBeLessThanOrEqual(VIEWPORT_HEIGHT);
  });
});

test.describe('Select List Opening', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Taps are checked in Select List Touch'
  );

  test('stays open after the click that opens it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await page.locator(`.${SELECT_CLASS_NAME} button`).click();
    await waitForPlacement(page);

    await expect(list).toBeVisible();

    await page.mouse.click(4, 4);

    await expect(list).toBeHidden();
  });
});

test.describe('Select List Focus Leave', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Tab is a key of the web platform'
  );

  test('closes when Tab leaves the footer for the next element', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerField' }}
      />
    );

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await page.getByRole('textbox', { name: 'custom value' }).click();
    await page.keyboard.press('Tab');

    await expect(list).toBeHidden();
    await expect(page.getByRole('button', { name: 'next' })).toBeFocused();
  });
});

test.describe('Select List Touch', () => {
  test.skip(
    ({ platform }) => platform === Platform.WEB,
    'Taps are checked on the touch devices'
  );

  test('stays open after the tap that opens it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await page.locator(`.${SELECT_CLASS_NAME} button`).tap();
    await waitForPlacement(page);

    await expect(list).toBeVisible();
  });

  test('closes on a tap outside', async ({ mount, page, appearance }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'scrolled' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await expect(list).toBeVisible();

    const box = await list.boundingBox();

    if (!box) {
      throw new Error('The list is not rendered');
    }

    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height + 30);

    await expect(list).toBeHidden();
  });
});
