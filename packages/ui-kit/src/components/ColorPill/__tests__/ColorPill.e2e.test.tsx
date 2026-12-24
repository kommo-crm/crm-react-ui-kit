import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance, APPEARANCE_ATTRIBUTE_NAME } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  ColorPillPrimarySmallTheme,
  ColorPillPrimaryTheme,
  type ColorPillThemeType,
} from '..';

import {
  ColorPillEllipsisPlaygroundItem,
  ColorPillPlaygroundItem,
  ColorPillStageColorsPlaygroundItem,
  ColorPillStretchedPlaygroundItem,
  ColorPillTextColorsPlaygroundItem,
  ColorPillTextLinePlaygroundItem,
  type ColorPillTestProps,
} from './ColorPill.e2e-playground';

const TEST_ID = 'color-pill';

type ThemeName = 'ColorPillPrimaryTheme' | 'ColorPillPrimarySmallTheme';

/**
 * Name of the theme, theme and title of its screenshots.
 */
const THEMES: Array<[ThemeName, ColorPillThemeType, string]> = [
  ['ColorPillPrimaryTheme', ColorPillPrimaryTheme, 'ColorPill Primary'],
  [
    'ColorPillPrimarySmallTheme',
    ColorPillPrimarySmallTheme,
    'ColorPill Primary Small',
  ],
];

/**
 * Values of the design; they are the same in both appearances.
 */
const HEIGHTS: Record<ThemeName, number> = {
  ColorPillPrimaryTheme: 24,
  ColorPillPrimarySmallTheme: 18,
};

const LINE_HEIGHT = 15;
const TEXT_OFFSET = 6;
const DARK_TEXT = 'rgb(54, 59, 68)';
const LIGHT_TEXT = 'rgb(255, 255, 255)';
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/**
 * A palette background: white in the default appearance, dark blue in the
 * alternative one.
 */
const APPEARANCE_COLOR = 'var(--crm-ui-kit-palette-background-primary)';

/**
 * Has marks above and below the line.
 */
const TALL_TEXT = 'ที่นี่ปู่ผู้ใหญ่';

/**
 * The page of the tests has `PT Sans` itself, so another font is checked.
 */
const FONT_STYLE = {
  '--crm-ui-kit-color-pill-font': 'Arial',
  '--crm-ui-kit-color-pill-font-weight': '700',
} as React.CSSProperties;

const stateCases: Array<[string, ColorPillTestProps]> = [
  ['default', {}],
  ['empty', { children: '' }],
  ['button', { as: 'button' }],
];

/**
 * Test name, background color of the prop, computed background and text color.
 */
const colorCases: Array<[string, string, string | RegExp, string]> = [
  ['light hex', '#FFCE5A', 'rgb(255, 206, 90)', DARK_TEXT],
  ['dark hex', '#CE3942', 'rgb(206, 57, 66)', LIGHT_TEXT],
  ['dark rgb', 'rgb(15 34 49)', 'rgb(15, 34, 49)', LIGHT_TEXT],
  [
    'dark color-mix',
    'color-mix(in srgb, #0F2231 80%, white)',
    /**
     * Browsers round the last digit differently.
     */
    /^color\(srgb 0\.247059 0\.30666\d 0\.35372\d\)$/,
    LIGHT_TEXT,
  ],
  ['semi-transparent', 'rgba(0, 0, 0, 0.5)', 'rgba(0, 0, 0, 0.5)', DARK_TEXT],
  ['invalid', 'CE3942', TRANSPARENT, DARK_TEXT],
  ['empty', '', TRANSPARENT, DARK_TEXT],
];

/**
 * Runs in the browser.
 */
const measureGeometry = (pill: Element) => {
  const root = pill.getBoundingClientRect();
  const text = pill.firstElementChild!.getBoundingClientRect();

  return {
    height: root.height,
    left: text.left - root.left,
    right: root.right - text.right,
    top: text.top - root.top,
    bottom: root.bottom - text.bottom,
  };
};

/**
 * Runs in the browser.
 */
const measureOverflow = (pills: Element[]) =>
  pills.map((pill) => {
    const label = pill.firstElementChild!;
    const { right } = pill.getBoundingClientRect();

    return {
      isTrimmed: label.scrollWidth > label.clientWidth,
      isInside: right <= pill.parentElement!.getBoundingClientRect().right,
    };
  });

/**
 * Runs in the browser.
 */
const measureTops = (pills: Element[]) =>
  pills.map((pill) => pill.getBoundingClientRect().top);

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'ColorPill has no platform-specific styles'
);

for (const [themeName, theme, title] of THEMES) {
  test.describe(title, () => {
    for (const [name, props] of stateCases) {
      test(
        name,
        async ({ mount, appearance, expectScreenshotClippedToContent }) => {
          await mount(
            <ColorPillPlaygroundItem
              appearance={appearance}
              props={props}
              theme={theme}
            />
          );
          await expectScreenshotClippedToContent();
        }
      );
    }
  });

  test.describe('ColorPill Button Focus', () => {
    test(
      themeName,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPillPlaygroundItem
            appearance={appearance}
            props={{ as: 'button' }}
            theme={theme}
          />
        );
        /**
         * The click gives the page focus: without it WebKit may skip the first
         * Tab.
         */
        await page.mouse.click(1, 1);
        await page.keyboard.press('Tab');
        await expect(page.getByTestId(TEST_ID)).toBeFocused();
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('ColorPill Stage Colors', () => {
    test(
      themeName,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPillStageColorsPlaygroundItem
            appearance={appearance}
            props={{}}
            themeName={themeName}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('ColorPill Ellipsis', () => {
    test(
      themeName,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPillEllipsisPlaygroundItem
            appearance={appearance}
            props={{}}
            theme={theme}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test.describe('ColorPill Text Colors', () => {
  test('ColorPillPrimaryTheme', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <ColorPillTextColorsPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={ColorPillPrimaryTheme}
      />
    );
    await expectScreenshotClippedToContent();
  });
});

test.describe('ColorPill Stretched', () => {
  test('ColorPillPrimaryTheme', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <ColorPillStretchedPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={ColorPillPrimaryTheme}
      />
    );
    await expectScreenshotClippedToContent();
  });
});

test.describe('ColorPill Measurements', () => {
  for (const [name, backgroundColor, background, color] of colorCases) {
    test(`text on ${name}`, async ({ mount, page, appearance }) => {
      await mount(
        <ColorPillPlaygroundItem
          appearance={appearance}
          props={{ backgroundColor }}
          theme={ColorPillPrimaryTheme}
        />
      );

      const pill = page.getByTestId(TEST_ID);

      await expect(pill).toHaveCSS('background-color', background);
      await expect(pill.locator('span')).toHaveCSS('color', color);
    });
  }

  test('text after a switch of the appearance', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{ backgroundColor: APPEARANCE_COLOR }}
        theme={ColorPillPrimaryTheme}
      />
    );

    const isAlternative = appearance === Appearance.ALTERNATIVE;
    const label = page.getByTestId(TEST_ID).locator('span');

    /**
     * Waits for the appearance of the playground: `ConfigProvider` may set it
     * after `mount` returns and undo the switch below.
     */
    await expect(label).toHaveCSS(
      'color',
      isAlternative ? LIGHT_TEXT : DARK_TEXT
    );

    await page.evaluate(
      ([name, value]) => document.documentElement.setAttribute(name, value),
      [
        APPEARANCE_ATTRIBUTE_NAME,
        isAlternative ? Appearance.DEFAULT : Appearance.ALTERNATIVE,
      ]
    );

    await expect(label).toHaveCSS(
      'color',
      isAlternative ? DARK_TEXT : LIGHT_TEXT
    );
  });

  test('button', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{ as: 'button' }}
        theme={ColorPillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);
    const offsets = await pill.evaluate(measureGeometry);

    await expect(pill).toHaveAttribute('type', 'button');
    await expect(pill).toHaveCSS('border-top-width', '0px');
    await expect(pill).toHaveCSS('margin-left', '0px');
    await expect(pill).toHaveCSS('cursor', 'pointer');
    await expect(pill).toHaveCSS('background-color', 'rgb(152, 203, 255)');
    await expect(pill.locator('span')).toHaveCSS('color', DARK_TEXT);
    await expect(pill.locator('span')).toHaveCSS('font-size', '13px');
    expect(offsets.height).toBe(HEIGHTS.ColorPillPrimaryTheme);
    expect(offsets.left).toBeCloseTo(TEXT_OFFSET, 1);
  });

  test('disabled button', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{ as: 'button', disabled: true }}
        theme={ColorPillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toBeDisabled();
    await expect(pill).toHaveCSS('cursor', 'default');
  });

  for (const [themeName, theme] of THEMES) {
    test(`empty in a line of text ${themeName}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <ColorPillTextLinePlaygroundItem
          appearance={appearance}
          props={{}}
          theme={theme}
        />
      );

      const pills = page.getByTestId(TEST_ID);

      await expect(pills).toHaveCount(2);

      const [emptyTop, filledTop] = await pills.evaluateAll(measureTops);

      expect(emptyTop).toBeCloseTo(filledTop, 1);
    });

    test(`geometry ${themeName}`, async ({ mount, page, appearance }) => {
      await mount(
        <ColorPillPlaygroundItem
          appearance={appearance}
          props={{}}
          theme={theme}
        />
      );

      const pill = page.getByTestId(TEST_ID);
      const label = pill.locator('span');
      const height = HEIGHTS[themeName];
      const lineOffset = (height - LINE_HEIGHT) / 2;

      await expect(pill).toHaveCSS('border-top-left-radius', '4px');
      await expect(pill).toHaveCSS('padding-top', '0px');
      await expect(pill).toHaveCSS('padding-left', `${TEXT_OFFSET}px`);
      await expect(label).toHaveCSS('font-size', '13px');
      await expect(label).toHaveCSS('line-height', `${LINE_HEIGHT}px`);
      await expect(label).toHaveCSS('font-weight', '400');

      const offsets = await pill.evaluate(measureGeometry);

      expect(offsets.height).toBe(height);
      expect(offsets.left).toBeCloseTo(TEXT_OFFSET, 1);
      expect(offsets.right).toBeCloseTo(TEXT_OFFSET, 1);
      expect(offsets.top).toBeCloseTo(lineOffset, 1);
      expect(offsets.bottom).toBeCloseTo(lineOffset, 1);
    });

    test(`parent with a scroll ${themeName}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <ColorPillPlaygroundItem
          appearance={appearance}
          props={{ children: TALL_TEXT }}
          theme={theme}
        />
      );

      const heights = await page.getByTestId(TEST_ID).evaluate((pill) => {
        const parent = pill.parentElement!;

        parent.style.cssText = 'display: flex; overflow-x: auto';

        return { client: parent.clientHeight, scroll: parent.scrollHeight };
      });

      expect(heights.scroll).toBe(heights.client);
    });
  }

  test('font of the theme', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{ style: FONT_STYLE }}
        theme={ColorPillPrimaryTheme}
      />
    );

    const label = page.getByTestId(TEST_ID).locator('span');

    await expect(label).toHaveCSS('font-family', /^Arial/);
    await expect(label).toHaveCSS('font-weight', '700');
  });

  test('hidden attribute', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{ hidden: true }}
        theme={ColorPillPrimaryTheme}
      />
    );

    await expect(page.getByTestId(TEST_ID)).toBeHidden();
  });

  test('hidden attribute set on the element', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPillPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={ColorPillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toBeVisible();
    await pill.evaluate((element) => element.setAttribute('hidden', ''));
    await expect(pill).toBeHidden();
  });

  test('stretched', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillStretchedPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={ColorPillPrimaryTheme}
      />
    );

    const { left, right } = await page
      .getByTestId(TEST_ID)
      .evaluate(measureGeometry);

    expect(left).toBeGreaterThan(TEXT_OFFSET);
    expect(left).toBeCloseTo(right, 1);
  });

  test('ellipsis', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPillEllipsisPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={ColorPillPrimaryTheme}
      />
    );

    const pills = page.getByTestId(TEST_ID);

    await expect(pills).toHaveCount(4);

    expect(await pills.evaluateAll(measureOverflow)).toEqual(
      Array(4).fill({ isTrimmed: true, isInside: true })
    );
  });
});
