import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  DROPDOWN_CLASS_NAME,
  LIST_CLASS_NAME,
  type CheckboxesDropdownScenario,
} from './CheckboxesDropdown.e2e-constants';
import { CheckboxesDropdownPlaygroundItem } from './CheckboxesDropdown.e2e-playground';

const SNAPSHOT_SCENARIOS: CheckboxesDropdownScenario[] = [
  'none',
  'one',
  'some',
  'six',
  'all',
  'twoVisible',
  'invalid',
  'disabled',
  'loading',
  'narrow',
  'longText',
  'opened',
  'openedSome',
  'openedAll',
  'openedNoSearch',
  'query',
  'nothingFound',
  'icons',
  'customOption',
  'loadingMore',
  'narrowOpened',
  'openedLoading',
];

/**
 * Loads the fonts before the dropdown mounts: an open panel scrolls into
 * view by the height it has at that moment, which a fallback font changes.
 * Moves the mouse to the corner: the page is shared by the tests of a worker,
 * and a pointer left by a hover case would highlight a row of the next one.
 */
test.beforeEach(async ({ page }) => {
  await page.mouse.move(0, 0);
  await page.evaluate(async () => {
    const loads: Promise<FontFace>[] = [];

    document.fonts.forEach((font) => {
      loads.push(font.load());
    });

    await Promise.all(loads);
  });
});

/**
 * Waits until floating-ui has placed the panel.
 */
const waitForPlacement = (page: Page) => {
  return page.evaluate(
    () =>
      new Promise((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(resolve));
      })
  );
};

const getControl = (page: Page) =>
  page.locator(`.${DROPDOWN_CLASS_NAME} > div`).first();

const getButton = (page: Page) =>
  page.locator(`.${DROPDOWN_CLASS_NAME} button`).first();

const getFocusBorder = (page: Page) =>
  getControl(page).locator('> span').last();

const getPanel = (page: Page) => page.locator(`.${LIST_CLASS_NAME}`);

/**
 * Colours of the design in both appearances.
 */
const COLORS = {
  [Appearance.DEFAULT]: {
    background: 'rgb(255, 255, 255)',
    border: 'rgb(197, 197, 197)',
    text: 'rgb(54, 59, 68)',
    secondaryText: 'rgb(146, 152, 155)',
    controlHover: 'rgb(251, 251, 251)',
    optionHover: 'rgb(245, 245, 245)',
  },
  [Appearance.ALTERNATIVE]: {
    background: 'rgb(21, 48, 67)',
    border: 'rgb(89, 102, 131)',
    text: 'rgb(242, 242, 242)',
    secondaryText: 'rgb(127, 139, 164)',
    controlHover: 'rgb(15, 34, 49)',
    optionHover: 'rgb(15, 34, 49)',
  },
};

const FOCUS_COLOR = 'rgb(0, 87, 169)';

const ERROR_COLOR = 'rgb(243, 117, 117)';

const bounds = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { left, top, width, height };
};

test.describe('CheckboxesDropdown', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The dropdown has no platform-specific styles'
  );

  for (const scenario of SNAPSHOT_SCENARIOS) {
    test(
      scenario,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CheckboxesDropdownPlaygroundItem
            appearance={appearance}
            props={{ scenario }}
          />
        );
        await waitForPlacement(page);
        await expectScreenshotClippedToContent();
      }
    );
  }

  test('focus from the keyboard draws the focus border around the control', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'some' }}
      />
    );

    await page.getByRole('checkbox', { name: 'Select all' }).focus();
    await page.keyboard.press('Tab');
    await expect(getButton(page)).toBeFocused();

    await expect(getFocusBorder(page)).toBeVisible();
    await expectScreenshotClippedToContent();
  });
});

test.describe('CheckboxesDropdown Hover', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName === 'firefox',
    'Hover styles apply under (hover: hover), which headless Firefox does not match'
  );

  test('hover changes the background of the control', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    const control = getControl(page);

    await expect(control).toHaveCSS(
      'background-color',
      COLORS[appearance].background
    );
    await getButton(page).hover();
    await expect(control).toHaveCSS(
      'background-color',
      COLORS[appearance].controlHover
    );
    await expectScreenshotClippedToContent();
  });

  test('a hovered option gets the hover background', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'openedSome' }}
      />
    );
    await waitForPlacement(page);

    const option = page.getByRole('option', { name: 'Chicago' });

    await option.hover();
    await expect(option).toHaveCSS(
      'background-color',
      COLORS[appearance].optionHover
    );
    await expectScreenshotClippedToContent();
  });

  test('a hovered select all row gets the hover background', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'opened' }}
      />
    );
    await waitForPlacement(page);

    const row = page.getByRole('option', { name: 'Select all' });

    await row.hover();
    await expect(row).toHaveCSS(
      'background-color',
      COLORS[appearance].optionHover
    );
    await expectScreenshotClippedToContent();
  });
});

test.describe('CheckboxesDropdown Geometry', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Sizes are checked in the desktop browsers'
  );

  test('the open panel covers the control: same left, top and width', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    const closed = await getControl(page).evaluate(bounds);

    await getButton(page).click();
    await expect(getPanel(page)).toBeVisible();
    await expect
      .poll(async () => {
        const { left, top, width } = await getPanel(page).evaluate(bounds);

        return { left, top, width };
      })
      .toEqual({ left: closed.left, top: closed.top, width: closed.width });
  });

  test('a panel that opens up covers the control to its bottom: same left, bottom and width', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 400 });
    await mount(
      <div style={{ paddingTop: 320 }}>
        <CheckboxesDropdownPlaygroundItem
          appearance={appearance}
          props={{ scenario: 'none' }}
        />
      </div>
    );

    const closed = await getControl(page).evaluate(bounds);

    await getButton(page).click();
    await expect(getPanel(page)).toBeVisible();
    await expect
      .poll(async () => {
        const { left, top, width, height } =
          await getPanel(page).evaluate(bounds);

        return { left, bottom: top + height, width };
      })
      .toEqual({
        left: closed.left,
        bottom: closed.top + closed.height,
        width: closed.width,
      });
  });

  test('a neighbour with z-index: 40 does not cover the open panel', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <div>
        <CheckboxesDropdownPlaygroundItem
          appearance={appearance}
          props={{ scenario: 'none' }}
        />
        <div
          data-testid="neighbour"
          style={{ position: 'relative', zIndex: 40, height: 100 }}
        />
      </div>
    );

    const control = await getControl(page).evaluate(bounds);
    const neighbour = await page.getByTestId('neighbour').evaluate(bounds);
    const point = {
      x: control.left + control.width / 2,
      y: neighbour.top + neighbour.height / 2,
    };

    const isOnTop = (locator: Locator) =>
      locator.evaluate(
        (node, { x, y }) => node.contains(document.elementFromPoint(x, y)),
        point
      );

    expect(await isOnTop(page.getByTestId('neighbour'))).toBe(true);

    await getButton(page).click();
    await expect(getPanel(page)).toBeVisible();
    await expect.poll(() => isOnTop(getPanel(page))).toBe(true);
  });

  test('the closed control is 36 px high', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    expect((await getControl(page).evaluate(bounds)).height).toBe(36);
  });

  test('six selected values make a column of five rows and the rest label, 176 px high', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'six' }}
      />
    );

    await expect(getButton(page)).toContainText('+1 options');
    expect((await getControl(page).evaluate(bounds)).height).toBe(176);
  });

  test('an option with fields grows to 52 px and keeps the checkbox in the middle', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'customOption' }}
      />
    );
    await waitForPlacement(page);

    const row = page.getByRole('option').last();
    const box = await row.evaluate(bounds);
    const checkbox = await row
      .locator('input[type="checkbox"]')
      .locator('..')
      .evaluate(bounds);

    expect(box.height).toBe(52);
    expect(checkbox.top + checkbox.height / 2).toBe(box.top + box.height / 2);
  });

  test('a query hides the select all row', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'query' }}
      />
    );
    await waitForPlacement(page);

    await expect(
      page.getByRole('option', { name: 'San Antonio' })
    ).toBeVisible();
    await expect(page.getByRole('option', { name: /Select/ })).toHaveCount(0);
  });

  test('in a narrow parent the checkbox and the arrow keep their size', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'narrow' }}
      />
    );

    const checkbox = await page
      .getByRole('checkbox', { name: 'Select all' })
      .locator('..')
      .evaluate(bounds);
    const arrow = await getControl(page)
      .locator('svg')
      .last()
      .locator('..')
      .evaluate(bounds);

    expect(checkbox.width).toBe(20);
    expect(arrow.width).toBe(20);
  });

  test('colours, borders and fonts follow the design', async ({
    mount,
    page,
    appearance,
  }) => {
    const colors = COLORS[appearance];

    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'invalid' }}
      />
    );

    const control = getControl(page);
    const value = page.getByText('None selected');

    await expect(control).toHaveCSS('background-color', colors.background);
    await expect(control).toHaveCSS('border-top-color', ERROR_COLOR);
    await expect(control).toHaveCSS('border-top-width', '1px');
    await expect(control).toHaveCSS('border-top-left-radius', '4px');
    await expect(value).toHaveCSS('color', colors.text);
    await expect(value).toHaveCSS('font-size', '15px');
    await expect(value).toHaveCSS('line-height', '20px');
  });

  test('the open panel and its rows take the design colours', async ({
    mount,
    page,
    appearance,
  }) => {
    const colors = COLORS[appearance];

    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'openedSome' }}
      />
    );
    await waitForPlacement(page);

    const panel = getPanel(page);
    const selectAll = page.getByRole('option', { name: 'Select none' });
    const option = page.getByRole('option', { name: 'Chicago' });

    await expect(panel).toHaveCSS('border-top-color', colors.border);
    await expect(panel).toHaveCSS('border-top-left-radius', '4px');
    await expect(panel).toHaveCSS('background-color', colors.background);
    await expect(selectAll).toHaveCSS('color', colors.secondaryText);
    await expect(option).toHaveCSS('color', colors.text);
    await expect(option).toHaveCSS('background-color', colors.background);
    expect((await option.evaluate(bounds)).height).toBe(36);
  });

  test('the closed control has the default border and the focus border on focus', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    await expect(getControl(page)).toHaveCSS(
      'border-top-color',
      COLORS[appearance].border
    );

    await page.getByRole('checkbox', { name: 'Select all' }).focus();
    await expect(getFocusBorder(page)).toBeHidden();
    await page.keyboard.press('Tab');

    await expect(getFocusBorder(page)).toBeVisible();
    await expect(getFocusBorder(page)).toHaveCSS(
      'border-top-color',
      FOCUS_COLOR
    );
  });

  test('the focus border follows the width and the radius of the button border', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'customBorder' }}
      />
    );

    await page.getByRole('checkbox', { name: 'Select all' }).focus();
    await page.keyboard.press('Tab');

    const focusBorder = getFocusBorder(page);

    await expect(focusBorder).toHaveCSS('border-top-width', '3px');
    await expect(focusBorder).toHaveCSS('border-top-left-radius', '18px');
    expect(await focusBorder.evaluate(bounds)).toEqual(
      await getControl(page).evaluate(bounds)
    );
  });

  test('the focus border takes its own width and radius in a theme without a border', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'customFocusBorder' }}
      />
    );

    await page.getByRole('checkbox', { name: 'Select all' }).focus();
    await page.keyboard.press('Tab');

    const focusBorder = getFocusBorder(page);

    await expect(focusBorder).toHaveCSS('border-top-width', '2px');
    await expect(focusBorder).toHaveCSS('border-top-left-radius', '10px');
    expect(await focusBorder.evaluate(bounds)).toEqual(
      await getControl(page).evaluate(bounds)
    );
  });

  test('a mouse click on the box of the control selects every option', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    const box = await page
      .getByRole('checkbox', { name: 'Select all' })
      .locator('..')
      .evaluate(bounds);

    await page.mouse.click(box.left + box.width / 2, box.top + box.height / 2);

    await expect(getButton(page)).toContainText('All');
    await expect(
      page.getByRole('checkbox', { name: 'Select all' })
    ).toBeChecked();
  });

  test('a click on the arrow or on the padding of the border opens the list', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <CheckboxesDropdownPlaygroundItem
        appearance={appearance}
        props={{ scenario: 'none' }}
      />
    );

    const control = await getControl(page).evaluate(bounds);
    const arrow = await page
      .locator(`.${DROPDOWN_CLASS_NAME} [aria-hidden]`)
      .last()
      .evaluate(bounds);

    await page.mouse.click(
      arrow.left + arrow.width / 2,
      arrow.top + arrow.height / 2
    );

    await expect(getButton(page)).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(getButton(page)).toHaveAttribute('aria-expanded', 'false');

    await page.mouse.click(control.left + control.width - 2, control.top + 2);

    await expect(getButton(page)).toHaveAttribute('aria-expanded', 'true');
  });
});
