import React from 'react';
import { type Locator, type Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';
import { waitForFrames } from '@ui-kit/tests/e2e/page';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  InlineTabsFocusPlaygroundItem,
  InlineTabsPrimaryPlaygroundItem,
  InlineTabsSecondaryPlaygroundItem,
  InlineTabsStatesPlaygroundItem,
  type InlineTabsStatesTestProps,
  type InlineTabsTestProps,
} from './InlineTabs.e2e-playground';

export const combinations = multiCartesian<InlineTabsTestProps>([
  {
    scenario: [
      'default',
      'selected',
      'hover',
      'overflow',
      'overflowSelected',
      'menuOpen',
      'truncated',
      'counters',
    ],
  },
]);

const prepare = async (
  page: Page,
  scenario: InlineTabsTestProps['scenario'],
  hasTouch: boolean
) => {
  await page.evaluate(() => document.fonts.ready);

  if (scenario === 'hover') {
    await page.getByRole('tab', { name: 'Media' }).hover();
  }

  if (scenario === 'menuOpen') {
    /**
     * The menu opens on hover, and on touch devices `ContextMenu` switches
     * to opening on tap.
     */
    const overflowButton = page.locator('button[aria-haspopup]');

    await (hasTouch ? overflowButton.tap() : overflowButton.hover());
    await page.getByRole('menu').waitFor();
  } else {
    await page.locator('[data-inline-tabs-slider]').waitFor();
  }

  /**
   * Lets the slider finish moving to the selected tab and the layout settle
   * after the fonts are loaded.
   */
  await page.waitForTimeout(500);
};

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('InlineTabs Primary', () => {
    test(
      label,
      async ({
        mount,
        page,
        hasTouch,
        appearance,
        expectScreenshotClippedToContent,
      }) => {
        await mount(
          <InlineTabsPrimaryPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await prepare(page, props.scenario, hasTouch);
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('InlineTabs Secondary', () => {
    test(
      label,
      async ({
        mount,
        page,
        hasTouch,
        appearance,
        expectScreenshotClippedToContent,
      }) => {
        await mount(
          <InlineTabsSecondaryPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await prepare(page, props.scenario, hasTouch);
        await expectScreenshotClippedToContent();
      }
    );
  });
}

const TEXT = 'rgb(104, 122, 130)';
const WHITE = 'rgb(255, 255, 255)';
const DARK_GRAY = 'rgb(98, 117, 125)';
const OWN_COLOR = 'rgb(1, 2, 3)';

/**
 * Focus frame of the kit, the same in both themes and appearances.
 */
const FOCUS_OUTLINE = 'rgb(0, 87, 169) solid 2px';

/**
 * Colors of the parts by the theme and the appearance.
 */
const COLORS = {
  Primary: {
    hover: 'rgba(255, 255, 255, 0.6)',
    selected: WHITE,
    menuSelected: { default: WHITE, alternative: WHITE },
    background: { default: 'rgb(32, 61, 73)', alternative: 'rgb(3, 36, 47)' },
    separator: { default: 'rgb(57, 82, 93)', alternative: 'rgb(57, 82, 93)' },
  },
  Secondary: {
    hover: DARK_GRAY,
    selected: DARK_GRAY,
    menuSelected: { default: 'rgb(32, 61, 73)', alternative: WHITE },
    background: {
      default: 'rgb(245, 245, 245)',
      alternative: 'rgb(15, 34, 49)',
    },
    separator: {
      default: 'rgb(227, 227, 227)',
      alternative: 'rgb(40, 72, 96)',
    },
  },
};

const THEMES = ['Primary', 'Secondary'] as const;

/**
 * Widths of the list: all tabs fit, two of them fit, none fits.
 */
const WIDTH = { ALL: 320, TWO: 170, NONE: 60 };

const getParts = (page: Page) => ({
  slider: page.locator('[data-inline-tabs-slider]'),
  button: page.getByRole('button', { name: 'More tabs' }),
  menu: page.getByRole('menu'),
  getTab: (name: string) => page.getByRole('tab', { name }),
  getItem: (name: string) => page.getByRole('menuitem', { name }),
});

const getColor = (locator: Locator) =>
  locator.evaluate((element) => getComputedStyle(element).color);

/**
 * Element of the tab that gets `className`, in the panel or in the menu.
 */
const getInner = (outer: Locator) => outer.locator('> *').first();

test.describe('InlineTabs focus', () => {
  test('keeps focus on a tab shifted by a tab inserted before it', async ({
    mount,
    page,
    appearance,
  }) => {
    const tabs = ['Main', 'Products', 'Media'];

    const component = await mount(
      <InlineTabsFocusPlaygroundItem appearance={appearance} props={{ tabs }} />
    );

    await page.locator('[data-inline-tabs-slider]').waitFor();
    await page.getByRole('tab', { name: 'Media' }).focus();

    await component.update(
      <InlineTabsFocusPlaygroundItem
        appearance={appearance}
        props={{ tabs: ['New', ...tabs] }}
      />
    );

    await expect(page.getByRole('tab')).toHaveCount(4);
    await expect(page.getByRole('tab', { name: 'Media' })).toBeFocused();
  });

  for (const from of ['button', 'menu'] as const) {
    test(`focus goes from the ${from} to the last tab when all tabs fit`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme: 'Primary', width: WIDTH.TWO, value: 'main' }}
        />
      );

      const { button, getItem, getTab } = getParts(page);

      await button.focus();

      if (from === 'menu') {
        await page.keyboard.press('Enter');
        await expect(getItem('Media')).toBeFocused();
      }

      await page.getByTestId('parent').evaluate((parent, width) => {
        parent.style.width = `${width}px`;
      }, WIDTH.ALL);

      await expect(button).toBeHidden();
      await expect(getTab('Reports')).toBeFocused();

      await waitForFrames(page);
      await page.keyboard.press('ArrowLeft');

      await expect(getTab('Media')).toBeFocused();
    });
  }
});

test.describe('InlineTabs states', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName === 'firefox',
    'Headless Firefox reports no pointer that can hover'
  );

  for (const scale of [0.5, 0]) {
    test(`the tabs keep their places after the scale ${scale} of a parent`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme: 'Primary', width: WIDTH.ALL, value: 'main' }}
        />
      );

      const { button, slider, getTab } = getParts(page);
      const setScale = (value: string) =>
        page.locator('#root').evaluate((root, transform) => {
          root.style.transform = transform;
        }, value);

      const getBox = async (locator: Locator) => {
        const box = await locator.boundingBox();

        return box && [Math.round(box.x), Math.round(box.width)];
      };

      await expect(slider).toBeVisible();
      await setScale(`scale(${scale})`);
      await page.getByTestId('parent').evaluate((parent, width) => {
        parent.style.width = `${width}px`;
      }, WIDTH.TWO);
      await expect(button).toBeAttached();
      await getTab('Products').focus();
      await page.keyboard.press('Enter');
      await expect(getTab('Products')).toHaveAttribute('aria-selected', 'true');
      await setScale('');

      await expect(button).toBeVisible();
      await expect(page.getByRole('tab')).toHaveCount(2);
      await expect
        .poll(() => getBox(slider))
        .toEqual(await getBox(getTab('Products')));
    });
  }

  for (const theme of THEMES) {
    test(`${theme}: hover on the overflow button`, async ({
      mount,
      page,
      appearance,
      browserName,
      expectScreenshotClippedToContent,
    }) => {
      test.skip(browserName !== 'chromium', 'Shared styles');

      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme, width: WIDTH.TWO, value: 'main', height: 120 }}
        />
      );

      const { button, menu, slider } = getParts(page);

      await expect(slider).toBeVisible();
      await expect(button).toHaveCSS('color', TEXT);
      await button.hover();
      await expect(menu).toBeVisible();
      await expect(button).toHaveCSS('color', COLORS[theme].hover);
      await expect(slider).toBeHidden();
      await page.waitForTimeout(300);
      await expectScreenshotClippedToContent();
    });

    test(`${theme}: the overflow button marks a selected hidden tab only while the menu is closed`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme, width: WIDTH.TWO, value: 'reports' }}
        />
      );

      const { button, slider, getItem } = getParts(page);

      await expect(slider).toBeVisible();
      await expect(button).toHaveCSS('color', COLORS[theme].selected);

      await button.hover();
      await getItem('Reports').hover();

      await expect(button).toHaveCSS('color', TEXT);
      await expect(slider).toBeHidden();

      await page.mouse.move(600, 500);

      await expect(button).toHaveCSS('color', COLORS[theme].selected);
      await expect(slider).toBeVisible();
    });

    test(`${theme}: the menu takes the colors of its parts`, async ({
      mount,
      page,
      appearance,
    }) => {
      const colors = COLORS[theme];
      const mode =
        appearance === Appearance.ALTERNATIVE ? 'alternative' : 'default';

      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme, width: WIDTH.TWO, value: 'reports' }}
        />
      );

      const { button, menu, getItem } = getParts(page);

      await button.hover();
      await getItem('Media').hover();

      await expect(menu).toHaveCSS('background-color', colors.background[mode]);
      await expect(getInner(getItem('Media'))).toHaveCSS('color', colors.hover);
      await expect(getInner(getItem('Media'))).toHaveCSS('font-size', '15px');
      await expect(getInner(getItem('Media'))).toHaveCSS('line-height', '20px');
      await expect(getItem('Media')).toHaveCSS(
        'background-color',
        colors.background[mode]
      );
      await expect(getItem('Media')).toHaveCSS('border-top-width', '0px');

      await getItem('Reports').hover();

      await expect(getInner(getItem('Media'))).toHaveCSS('color', TEXT);
      await expect(getInner(getItem('Reports'))).toHaveCSS(
        'color',
        colors.menuSelected[mode]
      );
      await expect(getItem('Reports')).toHaveCSS('height', '36px');
      await expect(getItem('Reports')).toHaveCSS(
        'border-top-color',
        colors.separator[mode]
      );
    });
  }

  test('one class on a tab overrides its color in every state and in the menu', async ({
    mount,
    page,
    appearance,
  }) => {
    const props: InlineTabsStatesTestProps = {
      theme: 'Primary',
      width: WIDTH.TWO,
      value: 'main',
      hasOwnColor: true,
    };

    const component = await mount(
      <InlineTabsStatesPlaygroundItem appearance={appearance} props={props} />
    );

    const { button, slider, getTab, getItem } = getParts(page);

    await expect(slider).toBeVisible();
    await getTab('Products').hover();
    await expect(getTab('Products')).toHaveCSS('color', COLORS.Primary.hover);

    expect(await getColor(getInner(getTab('Main')))).toBe(OWN_COLOR);
    expect(await getColor(getInner(getTab('Products')))).toBe(OWN_COLOR);

    await button.hover();
    await getItem('Media').hover();
    await expect(getItem('Media')).toHaveCSS('color', COLORS.Primary.hover);

    expect(await getColor(getInner(getItem('Media')))).toBe(OWN_COLOR);
    expect(await getColor(getInner(getItem('Reports')))).toBe(OWN_COLOR);

    await getItem('Reports').click();
    await component.update(
      <InlineTabsStatesPlaygroundItem appearance={appearance} props={props} />
    );
    await button.hover();
    await expect(getItem('Reports')).toHaveAttribute('data-selected');

    expect(await getColor(getInner(getItem('Reports')))).toBe(OWN_COLOR);
  });

  for (const [theme, target] of [
    ['Secondary', 'tab'],
    ['Secondary', 'overflow button'],
    ['Primary', 'tab'],
    ['Primary', 'overflow button'],
  ] as const) {
    const suffix = theme === 'Primary' ? ' in the primary theme' : '';

    test(`Keyboard focus on the ${target}${suffix}`, async ({
      mount,
      page,
      appearance,
      browserName,
      expectScreenshotClippedToContent,
    }) => {
      test.skip(browserName !== 'chromium', 'WebKit skips a tab stop by Tab');

      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{ theme, width: WIDTH.TWO, value: 'main' }}
        />
      );

      const { button, slider, getTab } = getParts(page);

      await expect(slider).toBeVisible();
      await page.keyboard.press('Tab');
      await expect(getTab('Main')).toBeFocused();

      if (target === 'overflow button') {
        await page.keyboard.press('Tab');
      }

      const focused = target === 'tab' ? getTab('Main') : button;

      await expect(focused).toBeFocused();
      await expect(focused).toHaveCSS('outline', FOCUS_OUTLINE);
      await expect(focused).toHaveCSS('outline-offset', '-2px');
      await expectScreenshotClippedToContent();
    });
  }

  for (const parentDisplay of ['flex', 'grid'] as const) {
    test(`the tabs go to the menu and come back inside ${parentDisplay}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <InlineTabsStatesPlaygroundItem
          appearance={appearance}
          props={{
            theme: 'Primary',
            width: WIDTH.TWO,
            value: 'main',
            parentDisplay,
          }}
        />
      );

      const { button } = getParts(page);

      await expect(button).toBeVisible();
      await expect(page.getByRole('tab')).toHaveText(['Main', 'Products']);

      const list = await page.getByRole('tablist').boundingBox();

      expect(list?.width).toBe(WIDTH.TWO);

      await page.getByTestId('parent').evaluate((node, width) => {
        node.style.width = `${width}px`;
      }, WIDTH.ALL);

      await expect(button).toBeHidden();
      await expect(page.getByRole('tab')).toHaveCount(4);
    });
  }

  test('the arrows, Home and End move focus between the visible tabs', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{ theme: 'Primary', width: WIDTH.TWO, value: 'main' }}
      />
    );

    const main = page.getByRole('tab', { name: 'Main' });
    const products = page.getByRole('tab', { name: 'Products' });

    await expect(page.getByRole('tab')).toHaveCount(2);
    await main.focus();

    await page.keyboard.press('End');
    await expect(products).toBeFocused();

    await page.keyboard.press('Home');
    await expect(main).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(products).toBeFocused();

    await page.keyboard.press('ArrowLeft');
    await expect(main).toBeFocused();
  });

  test('only the overflow button is left when no tab fits', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{ theme: 'Primary', width: WIDTH.NONE, value: 'main' }}
      />
    );

    const { button } = getParts(page);

    await expect(button).toBeVisible();
    await expect(page.getByRole('tab')).toHaveCount(0);

    const list = await page.getByRole('tablist').boundingBox();
    const box = await button.boundingBox();

    expect(list?.width).toBe(WIDTH.NONE);
    expect(box && list && box.x >= list.x).toBe(true);
    expect(box && list && box.x + box.width).toBe(list && list.x + list.width);

    await button.hover();
    await expect(page.getByRole('menuitem')).toHaveText([
      'Main',
      'Products',
      'Media',
      'Reports',
    ]);
  });

  test('the own click handler of the overflow button runs next to the menu', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{ theme: 'Primary', width: WIDTH.TWO, value: 'main' }}
      />
    );

    const { button, menu } = getParts(page);

    await button.click();

    await expect(button).toHaveAttribute('data-click-count', '1');
    await expect(menu).toBeVisible();
  });

  test('Escape closes the menu before the window around it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{
          theme: 'Secondary',
          width: WIDTH.TWO,
          value: 'main',
          isInModal: true,
        }}
      />
    );

    const { button, menu, getItem } = getParts(page);
    const dialog = page.getByRole('dialog', { name: 'Window' });

    await expect(dialog).toBeVisible();

    await button.focus();
    await page.keyboard.press('Enter');
    await expect(getItem('Media')).toBeFocused();
    await page.keyboard.press('Escape');

    await expect(menu).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(button).toBeFocused();

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
  });

  test('Escape closes the menu opened by hover before the window around it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{
          theme: 'Secondary',
          width: WIDTH.TWO,
          value: 'main',
          isInModal: true,
        }}
      />
    );

    const { button, menu } = getParts(page);
    const dialog = page.getByRole('dialog', { name: 'Window' });

    await expect(dialog).toBeVisible();
    await button.hover();
    await expect(menu).toBeVisible();

    /**
     * The menu handles Escape only after the effects that follow the opening. A
     * key sent in the same frame goes to the window around it.
     */
    await waitForFrames(page);
    await page.keyboard.press('Escape');

    await expect(menu).toBeHidden();
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');

    await expect(dialog).toBeHidden();
  });
});

test.describe('InlineTabs touch', () => {
  test.skip(({ platform }) => platform === Platform.WEB, 'Touch only');

  test('a tap does not leave the hover color on a tab', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <InlineTabsStatesPlaygroundItem
        appearance={appearance}
        props={{
          theme: 'Primary',
          width: WIDTH.ALL,
          value: 'main',
          isFixed: true,
        }}
      />
    );

    const { slider, getTab } = getParts(page);

    await expect(slider).toBeVisible();
    await getTab('Media').tap();
    await page.waitForTimeout(400);

    expect(await getColor(getTab('Media'))).toBe(TEXT);
  });
});
