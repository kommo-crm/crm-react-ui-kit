import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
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
  'pageBottomTall',
  'pageBottomWithoutFlip',
  'pageScroll',
];

/**
 * Loads the fonts before the Select mounts. The page scrolls to the open
 * list once, by the height the list has at that moment: with a fallback
 * font the options have another height, and the scroll depends on
 * the time the font takes to load.
 */
test.beforeEach(async ({ page }) => {
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load('400 15px "PT Sans"'),
      document.fonts.load('700 15px "PT Sans"'),
    ]);
  });
});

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

const getScrollTop = (locator: Locator) => {
  return locator.evaluate((node) => node.scrollTop);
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

        if (scenario === 'longContent') {
          await page.getByTestId('select-footer').scrollIntoViewIfNeeded();
        }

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

  test('flips above when the box hidden at the opening is shown', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'pageBottom');

    const hidingStyle = await page.addStyleTag({
      content: `.${LIST_CLASS_NAME} { display: none !important; }`,
    });

    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pageBottom' }}
      />
    );
    await waitForPlacement(page);
    await hidingStyle.evaluate((node) => (node as Element).remove());
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style.top).toBe('auto');
    expect(rects.box.bottom).toBeLessThanOrEqual(VIEWPORT_HEIGHT);
  });

  test('opens below and scrolls the page when it fits on neither side', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'pageBottomTall');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pageBottomTall' }}
      />
    );
    await waitForPlacement(page);

    const rects = await getRects(page);

    expect(rects.style).toEqual({ top: '', bottom: '' });
    expect(rects.scrollY).toBeGreaterThan(0);
    expect(rects.box.top).toBeGreaterThanOrEqual(0);
    expect(rects.box.bottom).toBeLessThanOrEqual(VIEWPORT_HEIGHT);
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

  test('takes the side again when the page scrolls under the open list', async ({
    mount,
    page,
    appearance,
  }) => {
    await setShortViewport(page, 'pageScroll');
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pageScroll' }}
      />
    );
    await waitForPlacement(page);

    const above = await getRects(page);

    expect(above.style.top).toBe('auto');

    await page.evaluate(() => window.scrollBy(0, 150));
    await waitForPlacement(page);

    const below = await getRects(page);

    expect(below.style).toEqual({ top: '', bottom: '' });
    expect(below.box.top).toBeCloseTo(below.select.top, 0);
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

  test('closes when Shift+Tab leaves the options for the Select button', async ({
    mount,
    page,
    appearance,
    browserName,
  }) => {
    test.skip(
      browserName === 'webkit',
      'WebKit leaves buttons out of the Tab order, as Safari does'
    );

    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerField' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await expect(list.locator('ul')).toBeFocused();

    await page.keyboard.press('Shift+Tab');

    await expect(list).toBeHidden();
    await expect(page.locator(`.${SELECT_CLASS_NAME} button`)).toBeFocused();
  });

  test('leaves the focus on the field that a fast click moves it to', async ({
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
    const otherField = page.getByRole('textbox', { name: 'other field' });

    await page.getByRole('textbox', { name: 'custom value' }).click();
    await otherField.click();

    await expect(list).toBeHidden();
    await expect(otherField).toBeFocused();
  });

  for (const scenario of [
    'footerHiddenField',
    'footerInvisibleField',
    'footerInertField',
  ] as const) {
    test(`stays open when Tab skips an unavailable footer field: ${scenario}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectListPlaygroundItem
          appearance={appearance}
          props={{ scenario }}
        />
      );

      const list = page.locator(`.${LIST_CLASS_NAME}`);

      await expect(list.getByRole('list')).toBeFocused();
      await page.keyboard.press('Tab');

      await expect(
        page.getByRole('textbox', { name: 'next field' })
      ).toBeFocused();
      await waitForPlacement(page);
      await expect(list).toBeVisible();
    });
  }

  test('closes when Tab leaves an editable footer without a tab index', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerEditor' }}
      />
    );

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await expect(list.getByRole('list')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('textbox', { name: 'editor' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(
      page.getByRole('textbox', { name: 'next field' })
    ).toBeFocused();
    await expect(list).toBeHidden();
  });

  test('stays open when a text selection in the footer field is released outside the list', async ({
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
    const field = page.getByRole('textbox', { name: 'custom value' });

    await field.fill('custom text');

    const fieldRect = await field.boundingBox();
    const listRect = await list.boundingBox();

    if (!fieldRect || !listRect) {
      throw new Error('The list is not rendered');
    }

    const y = fieldRect.y + fieldRect.height / 2;

    await page.mouse.move(fieldRect.x + fieldRect.width - 4, y);
    await page.mouse.down();
    await page.mouse.move(listRect.x + listRect.width + 40, y + 40, {
      steps: 5,
    });
    await page.mouse.up();
    await waitForPlacement(page);

    await expect(list).toBeVisible();
    await expect(field).toBeFocused();
  });

  test('stays open when the scrollbar thumb is released outside the list', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'scrolled' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);
    const thumb = list.locator('[data-orientation="vertical"] > div');

    await thumb.hover();

    const thumbRect = await thumb.boundingBox();
    const listRect = await list.boundingBox();

    if (!thumbRect || !listRect) {
      throw new Error('The list is not rendered');
    }

    await page.mouse.down();
    await page.mouse.move(
      listRect.x + listRect.width + 40,
      thumbRect.y + thumbRect.height + 40,
      { steps: 5 }
    );
    await page.mouse.up();
    await waitForPlacement(page);

    await expect(list).toBeVisible();
  });

  test('scrolls the options by the thumb and keeps the keys on them', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'scrolled' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);
    const options = list.getByRole('list');
    const viewport = list.locator('[data-radix-scroll-area-viewport]');
    const thumb = list.locator('[data-orientation="vertical"] > div');

    await thumb.hover();

    const thumbRect = await thumb.boundingBox();

    if (!thumbRect) {
      throw new Error('The scrollbar thumb is not rendered');
    }

    await page.mouse.down();
    await page.mouse.move(
      thumbRect.x + thumbRect.width / 2,
      thumbRect.y + thumbRect.height / 2 + 40,
      { steps: 5 }
    );
    await page.mouse.up();

    expect(await viewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(
      0
    );
    await expect(options).toBeFocused();

    await page.keyboard.press('Escape');

    await expect(list).toBeHidden();
  });

  test('keeps the focus in the footer field on a press of the footer text', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerNote' }}
      />
    );

    const list = page.locator(`.${LIST_CLASS_NAME}`);
    const field = page.getByRole('textbox', { name: 'custom value' });

    await field.click();
    await page.getByText('Footer text').click();

    await expect(field).toBeFocused();

    await page.keyboard.press('Escape');

    await expect(list).toBeHidden();
  });

  test('puts the caret of the footer field where it is clicked', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerNote' }}
      />
    );

    const field = page.getByRole('textbox', { name: 'custom value' });

    await field.click();
    await page.keyboard.press('End');
    await field.click({ position: { x: 2, y: 8 } });

    expect(
      await field.evaluate((node: HTMLInputElement) => node.selectionStart)
    ).toBe(0);
  });

  test('closes on a slow press of the Select button when the footer has a field', async ({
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

    /**
     * The list box covers the button unless it opens below it,
     * as with the themes of `DashedSelect` and `SelectPlaceholder`.
     */
    await page.addStyleTag({
      content: `.${LIST_CLASS_NAME} { --crm-ui-kit-list-top: 36px !important; }`,
    });

    const list = page.locator(`.${LIST_CLASS_NAME}`);
    const button = page.locator('button').first();

    await page.getByRole('textbox', { name: 'custom value' }).click();
    await button.hover();
    await page.mouse.down();
    await page.waitForTimeout(100);
    await page.mouse.up();

    await expect(list).toBeHidden();
    await expect(button).toBeFocused();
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

  test('scrolls the options by a swipe and stays open', async ({
    mount,
    page,
    appearance,
    browserName,
  }) => {
    test.skip(
      browserName !== 'chromium',
      'Playwright gives a touch scroll gesture only in Chromium'
    );

    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'moreSpaceBelow' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);
    const viewport = list.locator('[data-radix-scroll-area-viewport]');
    const rect = await viewport.boundingBox();

    if (!rect) {
      throw new Error('The list is not rendered');
    }

    const session = await page.context().newCDPSession(page);
    const x = rect.x + rect.width / 2;
    const steps = [0, 20, 40, 60, 80, 100].map(
      (shift) => rect.y + rect.height - 20 - shift
    );

    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y: steps[0] }],
    });

    for (const y of steps.slice(1)) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x, y }],
      });
    }

    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });

    await expect.poll(() => getScrollTop(viewport)).toBeGreaterThan(0);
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

  test('leaves the focus on the field that a tap moves it to', async ({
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
    const otherField = page.getByRole('textbox', { name: 'other field' });

    await page.getByRole('textbox', { name: 'custom value' }).tap();
    await otherField.tap();

    await expect(list).toBeHidden();
    await expect(otherField).toBeFocused();
  });
});

/**
 * Colors of the list in the themes, from the contract: the light theme
 * is the default appearance, the dark one is the alternative.
 */
const LIST_COLORS: Record<Appearance, Record<string, string>> = {
  [Appearance.DEFAULT]: {
    border: 'rgb(227, 227, 227)',
    background: 'rgb(255, 255, 255)',
    track: 'rgb(234, 234, 234)',
    thumb: 'rgb(205, 205, 205)',
    selected: 'rgb(245, 245, 245)',
    text: 'rgb(54, 59, 68)',
  },
  [Appearance.ALTERNATIVE]: {
    border: 'rgb(40, 72, 96)',
    background: 'rgb(21, 48, 67)',
    track: 'rgb(38, 65, 84)',
    thumb: 'rgb(57, 78, 95)',
    selected: 'rgb(15, 34, 49)',
    text: 'rgb(242, 242, 242)',
  },
};

test.describe('Select List Design', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'Sizes and colors of the theme do not depend on the engine'
  );

  test('the list box, options and scroll bar follow the theme', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'scrolled' }}
      />
    );
    await waitForPlacement(page);

    const colors = LIST_COLORS[appearance];
    const button = page.locator(`.${SELECT_CLASS_NAME} button`);
    const box = page.locator(`.${LIST_CLASS_NAME}`);
    const bar = box.locator('[data-orientation="vertical"]');
    const thumb = bar.locator('> div');
    const options = box.locator('li');
    const text = options.nth(1).locator('span span');

    const buttonRect = await button.boundingBox();
    const boxRect = await box.boundingBox();
    const barRect = await bar.boundingBox();
    const optionRect = await options.nth(0).boundingBox();
    const textRect = await text.boundingBox();

    if (!buttonRect || !boxRect || !barRect || !optionRect || !textRect) {
      throw new Error('The list is not rendered');
    }

    /**
     * The offset −13 and the height 211 differ from the mockup (−16 and 300):
     * proposal 1 of the contract keeps the released geometry.
     */
    expect(boxRect.x - buttonRect.x).toBe(-13);
    expect(boxRect.width - buttonRect.width).toBe(13);
    expect(boxRect.height).toBe(213);
    await expect(box).toHaveCSS('border-top-width', '1px');
    await expect(box).toHaveCSS('border-top-color', colors.border);
    await expect(box).toHaveCSS('border-radius', '4px');
    await expect(box).toHaveCSS('background-color', colors.background);

    expect(barRect.width).toBe(8);
    expect(barRect.x + barRect.width).toBe(boxRect.x + boxRect.width - 1);
    expect(barRect.y).toBe(boxRect.y + 1);
    await expect(bar).toHaveCSS('background-color', colors.track);
    await expect(bar).toHaveCSS('border-radius', '0px');
    await expect(thumb).toHaveCSS('background-color', colors.thumb);
    await expect(thumb).toHaveCSS('border-radius', '30px');

    expect(optionRect.height).toBe(34);
    expect(textRect.x - buttonRect.x).toBe(10);
    await expect(options.nth(0)).toHaveCSS('background-color', colors.selected);
    await expect(text).toHaveCSS('font-size', '15px');
    await expect(text).toHaveCSS('line-height', '20px');
    await expect(text).toHaveCSS('font-weight', '400');

    /**
     * 400 is also the weight of the page: a weight set through the theme
     * variable shows that the option reads it.
     */
    await options.nth(1).evaluate((node) => {
      node.style.setProperty('--crm-ui-kit-select-item-font-weight', '700');
    });
    await expect(text).toHaveCSS('font-weight', '700');
    await expect(text).toHaveCSS('color', colors.text);
  });

  test('a long option in a narrow parent ends with an ellipsis before the scroll bar', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'narrowParent' }}
      />
    );
    await waitForPlacement(page);

    const box = page.locator(`.${LIST_CLASS_NAME}`);
    const bar = box.locator('[data-orientation="vertical"]');
    const text = box.locator('li').nth(0).locator('span span');
    const barRect = await bar.boundingBox();
    const textRect = await text.boundingBox();

    if (!barRect || !textRect) {
      throw new Error('The list has no scroll bar');
    }

    expect(textRect.x + textRect.width).toBeLessThanOrEqual(barRect.x);
    await expect(text).toHaveCSS('text-overflow', 'ellipsis');
    expect(
      await text.evaluate((node) => node.scrollWidth > node.clientWidth)
    ).toBe(true);
  });

  test('the options and footer scroll together along one full-height track', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'longContent' }}
      />
    );
    await waitForPlacement(page);

    const box = page.locator(`.${LIST_CLASS_NAME}`);
    const viewport = box.locator('[data-radix-scroll-area-viewport]');
    const bar = box.locator('[data-orientation="vertical"]');
    const footer = viewport.getByTestId('select-footer');
    const option = viewport.getByRole('listitem').first();

    await expect(viewport).toHaveCount(1);
    await expect(bar).toHaveCount(1);
    await expect(footer).toHaveCSS('border-radius', '0px 0px 3px 3px');

    const visible = await viewport.boundingBox();
    const track = await bar.boundingBox();
    const before = await footer.boundingBox();
    const first = await option.boundingBox();

    if (!visible || !track || !before || !first) {
      throw new Error('The options, footer and track must be rendered');
    }

    expect(track.y).toBe(visible.y);
    expect(track.height).toBe(visible.height);
    expect(before.y + before.height).toBeGreaterThan(
      visible.y + visible.height
    );
    await viewport.evaluate((node) => {
      node.scrollTop = node.scrollHeight;
    });

    const distance = await getScrollTop(viewport);
    const after = await footer.boundingBox();
    const scrolledFirst = await option.boundingBox();

    if (!after || !scrolledFirst) {
      throw new Error('The list closed while scrolling');
    }

    expect(distance).toBeGreaterThan(0);
    expect(before.y - after.y).toBeCloseTo(distance, 0);
    expect(first.y - scrolledFirst.y).toBeCloseTo(distance, 0);
    expect(after.y + after.height).toBeCloseTo(visible.y + visible.height, 0);
    expect(after.x + after.width).toBeLessThanOrEqual(track.x);
  });

  test('a class of the consumer on the footer overrides its corners', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'longContent' }}
      />
    );
    await waitForPlacement(page);
    await page.addStyleTag({
      content: '.consumer-footer { border-radius: 0; }',
    });

    const footer = page.getByTestId('select-footer');

    await footer.evaluate((node) => node.classList.add('consumer-footer'));

    await expect(footer).toHaveCSS('border-radius', '0px');
  });

  test('a part above the options keeps the inner radius at the top corners', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footerFirst' }}
      />
    );
    await waitForPlacement(page);

    const box = page.locator(`.${LIST_CLASS_NAME}`);
    const part = box.getByTestId('select-footer');
    const scrollArea = box.locator('> div').last();
    const boxRect = await box.boundingBox();
    const partRect = await part.boundingBox();

    if (!boxRect || !partRect) {
      throw new Error('The list is not rendered');
    }

    await expect(part).toHaveText('Search');
    await expect(part).toHaveCSS('border-radius', '3px 3px 0px 0px');
    await expect(scrollArea).toHaveCSS('border-radius', '3px');
    expect(partRect.width).toBe(
      await box
        .getByRole('list')
        .evaluate((node) => node.getBoundingClientRect().width)
    );
    expect(partRect.y).toBe(boxRect.y + 1);
  });

  test('the options take the direction of the page', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectListPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'rightToLeft' }}
      />
    );
    await waitForPlacement(page);

    const list = page.locator(`.${LIST_CLASS_NAME}`);

    await expect(list.locator('li').first()).toHaveCSS('direction', 'rtl');
  });

  for (const scenario of ['emptyFooter', 'emptyFooterFirst'] as const) {
    test(`a part that renders nothing takes no place and leaves the options rounded: ${scenario}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectListPlaygroundItem
          appearance={appearance}
          props={{ scenario }}
        />
      );
      await waitForPlacement(page);

      const box = page.locator(`.${LIST_CLASS_NAME}`);
      const scrollArea = box
        .locator('> div')
        .filter({ has: page.locator('ul') });

      await expect(box.getByTestId('select-footer')).toHaveCSS(
        'display',
        'none'
      );
      await expect(scrollArea).toHaveCSS('border-radius', '3px');
    });
  }
});
