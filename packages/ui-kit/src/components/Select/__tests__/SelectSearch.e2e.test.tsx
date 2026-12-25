import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  LOADS_ATTRIBUTE,
  SEARCH_LIST_CLASS_NAME,
  SEARCH_SELECT_CLASS_NAME,
  type SelectSearchScenario,
} from './SelectSearch.e2e-constants';
import {
  SelectSearchHiddenPlayground,
  SelectSearchPlaygroundItem,
} from './SelectSearch.e2e-playground';

const SNAPSHOT_SCENARIOS: SelectSearchScenario[] = [
  'opened',
  'query',
  'longQuery',
  'ownIcons',
  'narrow',
  'nothingFound',
  'loading',
  'error',
  'loadingMore',
  'longEmpty',
  'longError',
];

/**
 * Loads the fonts before the Select mounts: the list opens on mount and
 * scrolls into view by the height it has at that moment, which a fallback
 * font changes.
 */
test.beforeEach(async ({ page }) => {
  await page.evaluate(async () => {
    const loads: Promise<FontFace>[] = [];

    document.fonts.forEach((font) => {
      loads.push(font.load());
    });

    await Promise.all(loads);
  });
});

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

/**
 * Marks the body when the `ul` with the options gets the focus.
 */
const trackListFocus = (page: Page) => {
  return page.evaluate(() => {
    document.addEventListener(
      'focusin',
      (event) => {
        if ((event.target as Element).tagName === 'UL') {
          document.body.dataset.listFocused = 'true';
        }
      },
      true
    );
  });
};

const getBox = (page: Page) => page.locator(`.${SEARCH_LIST_CLASS_NAME}`);

const getInput = (page: Page) => page.getByRole('combobox', { name: 'Search' });

test.describe('Select Search', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The field and the state rows have no platform-specific styles'
  );

  for (const scenario of SNAPSHOT_SCENARIOS) {
    test(
      scenario,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectSearchPlaygroundItem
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

test.describe('Select Search Behaviour', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Keys and the mouse are checked in the desktop browsers'
  );

  test('opening places the search panel over the button like the design: 16 px wider to the start, 1 px higher', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    const button = page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`);

    const bounds = (element: Element) => {
      const { left, right, top, width } = element.getBoundingClientRect();

      return { left, right, top, width };
    };

    const closed = await button.evaluate(bounds);

    await button.click();
    await expect(getInput(page)).toBeVisible();
    await expect
      .poll(() => getBox(page).evaluate(bounds))
      .toEqual({
        left: closed.left - 16,
        right: closed.right,
        top: closed.top - 1,
        width: closed.width + 16,
      });
    expect(await button.evaluate(bounds)).toEqual(closed);
  });

  test('the top of the list theme does not move the search panel off the design', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closedThemeTop' }}
      />
    );

    const button = page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`);

    const bounds = (element: Element) => {
      const { left, right, top, width } = element.getBoundingClientRect();

      return { left, right, top, width };
    };

    const closed = await button.evaluate(bounds);

    await button.click();
    await expect(getInput(page)).toBeVisible();
    await expect
      .poll(() => getBox(page).evaluate(bounds))
      .toEqual({
        left: closed.left - 16,
        right: closed.right,
        top: closed.top - 1,
        width: closed.width + 16,
      });
    expect(await button.evaluate(bounds)).toEqual(closed);
  });

  for (const scenario of ['closed', 'closedThemeTop'] as const) {
    test(`near the bottom of the window the search panel opens above the button and covers it 1 px lower (${scenario})`, async ({
      mount,
      page,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: 240 });
      await mount(
        <SelectSearchPlaygroundItem
          appearance={appearance}
          props={{ scenario }}
        />
      );

      const button = page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`);

      await button.evaluate((node, className) => {
        const root = node.closest(`.${className}`)?.parentElement;

        if (root) {
          root.style.paddingTop = '160px';
        }
      }, SEARCH_SELECT_CLASS_NAME);

      const bounds = (element: Element) => {
        const { left, right, bottom, width } = element.getBoundingClientRect();

        return { left, right, bottom, width };
      };

      const closed = await button.evaluate(bounds);

      await button.click();
      await expect(getInput(page)).toBeVisible();
      await waitForPlacement(page);
      expect(await getBox(page).evaluate(bounds)).toEqual({
        left: closed.left - 16,
        right: closed.right,
        bottom: closed.bottom + 1,
        width: closed.width + 16,
      });
    });
  }

  test('a hidden container that shows an open search panel places it above the button and focuses the field', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 240 });
    await mount(<SelectSearchHiddenPlayground appearance={appearance} />);
    await page.getByTestId('bounds').evaluate((node) => {
      node.style.display = 'block';
    });
    await waitForPlacement(page);

    const button = page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`);
    const getBottom = (element: Element) =>
      element.getBoundingClientRect().bottom;

    await expect(getInput(page)).toBeFocused();
    expect(await getBox(page).evaluate(getBottom)).toBe(
      (await button.evaluate(getBottom)) + 1
    );
  });

  test('a click inside the outer panel closes only the nested one while the outer Select renders a new onOpenChange', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'nested' }}
      />
    );

    await page.getByRole('button', { name: 'Inner' }).click();
    await page.getByRole('combobox', { name: 'Inner query' }).fill('a');
    await page.getByRole('combobox', { name: 'Inner query' }).press('e');
    const icon = page.getByTestId('outer-icon');
    const iconBox = await icon.boundingBox();

    if (!iconBox) {
      throw new Error('The outer search icon has no box');
    }

    /**
     * The nested panel must not cover the icon: a click on it would be
     * a click inside the nested panel.
     */
    expect(
      await page.evaluate(
        ({ x, y }) =>
          document.elementFromPoint(x, y)?.closest('[data-testid="outer-icon"]')
            ? 'icon'
            : document.elementFromPoint(x, y)?.outerHTML.slice(0, 120),
        { x: iconBox.x + iconBox.width / 2, y: iconBox.y + iconBox.height / 2 }
      )
    ).toBe('icon');
    await icon.click();

    await expect(
      page.getByRole('combobox', { name: 'Inner query' })
    ).toHaveCount(0);
    await expect(
      page.getByRole('combobox', { name: 'Outer query' })
    ).toBeVisible();
  });

  test('a click moves the focus into a portalled field of the panel and keeps the panel open', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'portalled' }}
      />
    );

    await page.getByRole('combobox', { name: 'Outer query' }).click();
    await page.getByRole('textbox', { name: 'Portalled field' }).click();

    await expect(
      page.getByRole('textbox', { name: 'Portalled field' })
    ).toBeFocused();
    await expect(
      page.getByRole('combobox', { name: 'Outer query' })
    ).toBeVisible();
  });

  test('the field takes the focus on open, the options never do', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    await trackListFocus(page);
    await page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`).click();
    await waitForPlacement(page);

    await expect(getInput(page)).toBeFocused();
    expect(
      await page.evaluate(() => document.body.dataset.listFocused)
    ).toBeUndefined();

    /**
     * Shows that the tracker marks a focused list.
     */
    await getBox(page).locator('ul').focus();

    expect(await page.evaluate(() => document.body.dataset.listFocused)).toBe(
      'true'
    );
  });

  test('typing filters the options and the clear button brings them back', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    );
    await waitForPlacement(page);

    const options = getBox(page).getByRole('option');

    await page.keyboard.type('dollar');

    await expect(options).toHaveCount(3);
    await expect(options.first()).toHaveClass(/hovered/);

    await page.locator(`.${SEARCH_LIST_CLASS_NAME} button`).click();

    await expect(options).toHaveCount(10);
    await expect(getInput(page)).toHaveValue('');
    await expect(getInput(page)).toBeFocused();
  });

  test('the arrows move the highlight over the found options and Enter selects', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    );
    await waitForPlacement(page);

    await page.keyboard.type('dollar');
    await expect(getBox(page).getByRole('option')).toHaveCount(3);
    await page.keyboard.press('ArrowDown');

    await expect(getInput(page)).toHaveAttribute(
      'aria-activedescendant',
      (await getBox(page).getByRole('option').nth(1).getAttribute('id')) ?? ''
    );

    await page.keyboard.press('Space');

    await expect(getInput(page)).toHaveValue('dollar ');

    await page.keyboard.press('Enter');

    await expect(getBox(page)).toBeHidden();
    await expect(
      page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`)
    ).toHaveText('Australian Dollar');
    await expect(
      page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`)
    ).toBeFocused();
  });

  test('Tab goes from the field to the error link, then out of the panel', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'retry' }}
      />
    );
    await waitForPlacement(page);

    await page.keyboard.press('Tab');

    await expect(page.getByRole('link', { name: 'Try again' })).toBeFocused();

    await page.keyboard.press('Tab');

    await expect(
      page.getByRole('button', { name: 'Add currency' })
    ).toBeFocused();
    await expect(getBox(page)).toBeHidden();
  });

  test('scrolling to the end loads the next portion once', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'loadMore' }}
      />
    );
    await waitForPlacement(page);

    const loads = () =>
      page.evaluate(
        (name) => document.body.getAttribute(name),
        LOADS_ATTRIBUTE
      );
    const options = getBox(page).getByRole('listbox');
    const viewport = options.locator(
      'xpath=ancestor::*[@data-radix-scroll-area-viewport][1]'
    );
    const field = getInput(page);
    const scrollToLastOption = () =>
      options.evaluate((list) => {
        list.lastElementChild?.scrollIntoView({ block: 'end' });
      });

    await expect(viewport).toHaveCount(1);
    await expect(viewport.getByRole('combobox')).toHaveCount(0);
    await expect(field).toBeFocused();

    const before = await field.boundingBox();

    expect(await loads()).toBe('0');

    await scrollToLastOption();
    await expect(options.getByRole('option')).toHaveCount(20);
    expect(await loads()).toBe('1');

    await scrollToLastOption();
    await expect(options.getByRole('option')).toHaveCount(30);
    expect(await loads()).toBe('2');
    expect(await viewport.evaluate((node) => node.scrollTop)).toBeGreaterThan(
      0
    );
    expect(await field.boundingBox()).toEqual(before);
    await expect(field).toBeFocused();

    await field.press('Escape');
    await expect(getBox(page)).toBeHidden();
    await expect(
      page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`)
    ).toBeFocused();
  });
});

test.describe('Select Search Touch', () => {
  test.skip(
    ({ platform }) => platform === Platform.WEB,
    'Taps are checked on the touch devices'
  );

  test('a tap opens the list without the focus in the field', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    await page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`).tap();
    await waitForPlacement(page);

    await expect(getBox(page)).toBeVisible();
    await expect(getInput(page)).not.toBeFocused();

    await getInput(page).tap();

    await expect(getInput(page)).toBeFocused();
  });

  test('a tap on the track scrolls the options and does not select one', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'closed' }}
      />
    );

    const button = page.locator(`.${SEARCH_SELECT_CLASS_NAME} button`);
    const value = await button.textContent();

    await button.tap();
    await waitForPlacement(page);

    const box = getBox(page);
    const viewport = box.locator('[data-radix-scroll-area-viewport]');
    const track = box.locator('[data-orientation="vertical"]');
    const getScrollTop = () => viewport.evaluate((node) => node.scrollTop);

    await expect(track).toBeVisible();

    const bar = await track.boundingBox();

    if (!bar) {
      throw new Error('Scrollbar is missing');
    }

    await track.tap({ position: { x: 4, y: bar.height - 10 } });
    await expect.poll(getScrollTop).toBeGreaterThan(0);
    await expect(box).toBeVisible();
    await expect(button).toHaveText(value ?? '');
  });
});

/**
 * Colors of the field from the design.
 */
const SEARCH_COLORS: Record<Appearance, Record<string, string>> = {
  [Appearance.DEFAULT]: {
    field: 'rgb(255, 255, 255)',
    error: 'rgb(206, 57, 66)',
    divider: 'rgb(197, 197, 197)',
    placeholder: 'rgb(146, 152, 155)',
    text: 'rgb(54, 59, 68)',
    selected: 'rgb(245, 245, 245)',
  },
  [Appearance.ALTERNATIVE]: {
    field: 'rgb(21, 48, 67)',
    error: 'rgb(243, 117, 117)',
    divider: 'rgb(89, 102, 131)',
    placeholder: 'rgb(127, 139, 164)',
    text: 'rgb(242, 242, 242)',
    selected: 'rgb(15, 34, 49)',
  },
};

const CLEAR_COLOR = 'rgb(47, 150, 209)';

const SPINNER_COLOR = 'rgb(76, 139, 247)';

test.describe('Select Search Design', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'Sizes of the theme do not depend on the engine'
  );

  test('the field is 36 px high plus its bottom line, with the icon, the query and the clear button of the design', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'query' }}
      />
    );
    await waitForPlacement(page);

    const colors = SEARCH_COLORS[appearance];
    const box = getBox(page);
    const field = getInput(page).locator('..');
    const icon = field.locator('> span');
    const input = getInput(page);
    const clear = field.locator('> button');

    const boxRect = await box.boundingBox();
    const fieldRect = await field.boundingBox();
    const iconRect = await icon.boundingBox();
    const inputRect = await input.boundingBox();
    const clearRect = await clear.boundingBox();

    if (!boxRect || !fieldRect || !iconRect || !inputRect || !clearRect) {
      throw new Error('The field is not rendered');
    }

    expect(fieldRect.x).toBe(boxRect.x + 1);
    expect(fieldRect.y).toBe(boxRect.y + 1);
    expect(fieldRect.width).toBe(boxRect.width - 2);
    expect(fieldRect.height).toBe(37);
    await expect(field).toHaveCSS('border-bottom-width', '1px');
    await expect(field).toHaveCSS('border-top-width', '0px');
    await expect(field).toHaveCSS('border-bottom-color', colors.divider);
    await expect(field).toHaveCSS('background-color', colors.field);
    await expect(field).toHaveCSS('border-top-left-radius', '3px');
    await expect(field).toHaveCSS('border-top-right-radius', '3px');

    expect(iconRect).toEqual({
      x: fieldRect.x + 8,
      y: fieldRect.y + 8,
      width: 20,
      height: 20,
    });
    await expect(icon).toHaveCSS('color', colors.placeholder);

    expect(inputRect.x).toBe(fieldRect.x + 36);
    expect(inputRect.height).toBe(20);
    await expect(input).toHaveCSS('font-size', '15px');
    await expect(input).toHaveCSS('line-height', '20px');
    await expect(input).toHaveCSS('font-weight', '400');
    await expect(input).toHaveCSS('color', colors.text);

    expect(clearRect.width).toBe(20);
    expect(clearRect.height).toBe(20);
    expect(clearRect.x + clearRect.width).toBe(
      fieldRect.x + fieldRect.width - 8
    );
    expect(clearRect.y).toBe(fieldRect.y + 8);
    await expect(clear).toHaveCSS('color', CLEAR_COLOR);
  });

  test('Select.EmptyValueItem has grey text and the rest of a usual option', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'emptyValue' }}
      />
    );
    await waitForPlacement(page);

    const colors = SEARCH_COLORS[appearance];
    const empty = page.getByRole('option', { name: 'No currency' });
    const usual = page.getByRole('option', { name: 'US Dollar' });

    await expect(empty).toHaveCSS('color', colors.placeholder);
    await expect(empty.getByText('No currency')).toHaveCSS(
      'color',
      colors.placeholder
    );
    await expect(usual).toHaveCSS('color', colors.text);
    await expect(empty).toHaveAttribute('aria-selected', 'true');
    await expect(empty).toHaveCSS('background-image', /^url\("data:image\/svg/);
    await expect(empty).toHaveCSS('background-color', colors.selected);

    for (const property of ['padding', 'font-size', 'font-weight', 'height']) {
      await expect(empty).toHaveCSS(
        property,
        await usual.evaluate(
          (node, name) => getComputedStyle(node).getPropertyValue(name),
          property
        )
      );
    }
  });

  test('the placeholder of the empty field has the secondary color', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    );
    await waitForPlacement(page);

    const input = getInput(page);

    await expect(input).toHaveAttribute('placeholder', 'Search');
    const rendered = await input.screenshot();

    await page.addStyleTag({
      content: `input[role="combobox"][placeholder]::placeholder { color: ${SEARCH_COLORS[appearance].placeholder} !important; opacity: 1 !important }`,
    });
    expect((await input.screenshot()).equals(rendered)).toBe(true);
  });

  test('the error text uses its theme color and the retry link inherits the row font', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'error' }}
      />
    );
    await waitForPlacement(page);

    const row = page.getByRole('alert');
    const link = row.getByRole('link');

    await expect(row.locator('> :first-child')).toHaveCSS(
      'color',
      SEARCH_COLORS[appearance].error
    );

    await expect(link).toHaveCSS('font-size', '15px');
    await expect(link).toHaveCSS('line-height', '20px');
  });

  test('the nothing found row is 36 px high with the text 8 px from the edge', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'nothingFound' }}
      />
    );
    await waitForPlacement(page);

    const row = page.getByRole('status');
    const rowRect = await row.boundingBox();
    const textRect = await row.locator('> *').first().boundingBox();

    if (!rowRect || !textRect) {
      throw new Error('The nothing found row is not rendered');
    }

    expect(rowRect.height).toBe(36);
    expect(textRect.x - rowRect.x).toBe(8);
  });

  test('the state rows are 36 px high with the text 8 px from the edge', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'error' }}
      />
    );
    await waitForPlacement(page);

    const box = await getBox(page).boundingBox();
    const row = page.getByRole('alert');
    const rowRect = await row.boundingBox();
    const textRect = await row.locator('> *').first().boundingBox();
    const linkRect = await row.getByRole('link').boundingBox();

    if (!box || !rowRect || !textRect || !linkRect) {
      throw new Error('The error row is not rendered');
    }

    expect(rowRect.height).toBe(36);
    expect(rowRect.width).toBe(box.width - 2);
    expect(textRect.x - rowRect.x).toBe(8);
    expect(linkRect.x).toBeGreaterThan(textRect.x + textRect.width);
    await expect(getBox(page).locator('ul')).toHaveCount(0);
  });

  test('the loading part takes the rest of the max height, the spinner in its center', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'loading' }}
      />
    );
    await waitForPlacement(page);

    const box = getBox(page);
    const boxRect = await box.boundingBox();
    const field = await getInput(page).locator('..').boundingBox();
    const part = box.getByTestId('loading');
    const partRect = await part.boundingBox();
    const spinner = await part.locator('span').boundingBox();

    if (!boxRect || !field || !partRect || !spinner) {
      throw new Error('The loading part is not rendered');
    }

    expect(boxRect.height).toBe(213);
    expect(partRect.y).toBe(field.y + field.height);
    expect(partRect.y + partRect.height).toBe(boxRect.y + boxRect.height - 1);
    expect(spinner.width).toBe(20);
    expect(
      await part
        .locator('span')
        .evaluate((node) => getComputedStyle(node, '::before').borderTopColor)
    ).toBe(SPINNER_COLOR);
    expect(spinner.x + spinner.width / 2).toBeCloseTo(
      partRect.x + partRect.width / 2,
      0
    );
    expect(spinner.y + spinner.height / 2).toBeCloseTo(
      partRect.y + partRect.height / 2,
      0
    );
    await expect(box).toHaveAttribute('aria-busy', 'true');
  });

  test('the loading part shows from the first letter, and the erased letter brings back the options with the highlighted one in view', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'pause' }}
      />
    );
    await waitForPlacement(page);

    const box = getBox(page);
    const loading = box.getByTestId('loading');

    const expectHighlightInView = async (name: string) => {
      const option = box.getByRole('option', { name, exact: true });

      await expect(loading).toHaveCount(0);
      await expect(getInput(page)).toHaveAttribute(
        'aria-activedescendant',
        (await option.getAttribute('id')) ?? ''
      );
      await expect(option).toBeInViewport({ ratio: 1 });
      await expect(getInput(page)).toBeFocused();
    };

    await expect(loading).toHaveCount(0);
    await page.keyboard.press('o');
    await expect(loading).toBeVisible();
    await expect(box.getByRole('option')).toHaveCount(0);
    await page.keyboard.press('Backspace');
    await expectHighlightInView('Option 15');

    await page.keyboard.press('o');
    await page.keyboard.press('Enter');
    await expectHighlightInView('Option 1');

    for (let index = 0; index < 11; index += 1) {
      await page.keyboard.press('ArrowDown');
    }

    await page.keyboard.press('p');
    await expect(loading).toBeVisible();
    await page.keyboard.press('Backspace');
    await expectHighlightInView('Option 12');
  });

  test('the loading more row is 36 px high after the options', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'loadingMore' }}
      />
    );
    await waitForPlacement(page);

    const list = await getBox(page).locator('ul').boundingBox();
    const row = getBox(page).locator('ul + div');
    const rowRect = await row.boundingBox();

    if (!list || !rowRect) {
      throw new Error('The loading more row is not rendered');
    }

    expect(rowRect.height).toBe(36);
    expect(rowRect.y).toBe(list.y + list.height);
  });

  test('the empty status region takes no place and leaves the options rounded', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    );
    await waitForPlacement(page);

    const region = page.getByRole('status');
    const scrollArea = getBox(page)
      .locator('> div')
      .filter({ has: page.locator('ul') });

    expect((await region.boundingBox())?.height).toBe(0);
    await expect(scrollArea).toHaveCSS('border-radius', '0px 0px 3px 3px');
  });
});
