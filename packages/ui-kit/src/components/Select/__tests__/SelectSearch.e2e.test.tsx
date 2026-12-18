import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import {
  LOADS_ATTRIBUTE,
  SEARCH_LIST_CLASS_NAME,
  SEARCH_SELECT_CLASS_NAME,
  type SelectSearchScenario,
} from './SelectSearch.e2e-constants';
import { SelectSearchPlaygroundItem } from './SelectSearch.e2e-playground';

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

    await expect(options).toHaveCount(8);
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

  test('Tab goes from the field to the error link, then to the footer', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectSearchPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'footer' }}
      />
    );
    await waitForPlacement(page);

    await page.keyboard.press('Tab');

    await expect(page.getByRole('link', { name: 'Try again' })).toBeFocused();

    await page.keyboard.press('Tab');

    await expect(
      page.getByRole('button', { name: 'Add currency' })
    ).toBeFocused();
    await expect(getBox(page)).toBeVisible();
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
    const viewport = getBox(page).locator('[data-radix-scroll-area-viewport]');
    const scrollToEnd = () =>
      viewport.evaluate((node) => {
        node.scrollTop = node.scrollHeight;
      });

    expect(await loads()).toBe('0');

    await scrollToEnd();

    await expect(getBox(page).getByRole('option')).toHaveCount(20);
    expect(await loads()).toBe('1');

    await scrollToEnd();

    await expect(getBox(page).getByRole('option')).toHaveCount(30);
    expect(await loads()).toBe('2');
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
});

test.describe('Select Search Design', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'Sizes of the theme do not depend on the engine'
  );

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
    const field = await box.locator('> div').first().boundingBox();
    const part = box.locator('> div').nth(1);
    const partRect = await part.boundingBox();
    const spinner = await part.locator('span').boundingBox();

    if (!boxRect || !field || !partRect || !spinner) {
      throw new Error('The loading part is not rendered');
    }

    expect(boxRect.height).toBe(213);
    expect(partRect.y).toBe(field.y + field.height);
    expect(partRect.y + partRect.height).toBe(boxRect.y + boxRect.height - 1);
    expect(spinner.width).toBe(20);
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
