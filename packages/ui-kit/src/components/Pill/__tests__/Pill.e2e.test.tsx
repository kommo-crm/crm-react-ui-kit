import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { FOCUSABLE_ELEMENT_ID } from '@ui-kit/tests/e2e/constants';
import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  PillPrimarySmallTheme,
  PillPrimaryTheme,
  type PillProps,
  type PillThemeType,
} from '..';

import {
  PillEllipsisPlaygroundItem,
  PillInlinePlaygroundItem,
  PillPlaygroundItem,
} from './Pill.e2e-playground';
import { TEST_ID } from './Pill.e2e-constants';

type PillTestProps = Partial<PillProps>;

type PillThemeName = 'PillPrimaryTheme' | 'PillPrimarySmallTheme';

/**
 * Makes the pill focusable, as a field does, and lets `setFocusOnElement` find it.
 */
const FOCUS: PillTestProps = { id: FOCUSABLE_ELEMENT_ID, tabIndex: -1 };

const VIP_TAG: PillTestProps = {
  backgroundColor: '#10599D',
  borderColor: '#10599D',
};

/**
 * Its border differs from the focused one: the VIP border is close to it.
 */
const PARTNER_TAG: PillTestProps = {
  backgroundColor: '#6A0F49',
  borderColor: '#6A0F49',
};

/**
 * A solid background without a border, as a channel of the AI agent: a theme
 * of the consumer with its own opacity.
 */
const SolidTheme: PillThemeType = {
  ...PillPrimarySmallTheme,
  '--crm-ui-kit-pill-background-opacity': '1',
};

const CHANNEL_TAG: PillTestProps = {
  backgroundColor: '#C1E0FF',
  color: '#363B44',
  borderColor: 'transparent',
};

/**
 * The button has the geometry of the `<span>`.
 * The `<span>` case has no suffix in its name.
 */
const ROOTS: Array<[string, PillTestProps]> = [
  ['', {}],
  [' button', { as: 'button' }],
];

const THEMES: Array<[PillThemeName, PillThemeType]> = [
  ['PillPrimaryTheme', PillPrimaryTheme],
  ['PillPrimarySmallTheme', PillPrimarySmallTheme],
];

/**
 * Values of the design.
 */
const SIZES: Record<PillThemeName, { height: number; paddingTop: number }> = {
  PillPrimaryTheme: { height: 24, paddingTop: 1 },
  PillPrimarySmallTheme: { height: 20, paddingTop: 0 },
};

const FONTS: Record<PillThemeName, { fontSize: string; lineHeight: string }> = {
  PillPrimaryTheme: { fontSize: '15px', lineHeight: '20px' },
  PillPrimarySmallTheme: { fontSize: '13px', lineHeight: '18px' },
};

const COLORS = {
  [Appearance.DEFAULT]: {
    background: 'rgb(255, 255, 255)',
    border: 'rgb(197, 197, 197)',
    text: 'rgb(54, 59, 68)',
  },
  [Appearance.ALTERNATIVE]: {
    background: 'rgb(21, 48, 67)',
    border: 'rgb(89, 102, 131)',
    text: 'rgb(242, 242, 242)',
  },
};

const FOCUSED_BORDER = 'rgb(19, 117, 171)';
const INVALID_BORDER = 'rgb(243, 117, 117)';
const TAG_BORDER = 'rgb(16, 89, 157)';
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/**
 * 1px of the border and 5px of the padding.
 */
const TEXT_OFFSET = 6;

/**
 * Has marks above and below the line.
 */
const TALL_TEXT = 'ที่นี่ปู่ผู้ใหญ่';

/**
 * The page of the tests has `PT Sans` itself, so another font is checked.
 */
const FONT_STYLE = {
  '--crm-ui-kit-pill-font': 'Arial',
  '--crm-ui-kit-pill-font-weight': '700',
} as React.CSSProperties;

const PAGE_STYLES = `
  * { font-family: serif; font-weight: 300; font-style: italic; }
  span { font-size: 20px; line-height: 30px; color: red; }
`;

/**
 * A margin of the page for `button`: the browsers give a button no margin
 * of their own, so only a rule of the page shows the reset of `.button`.
 */
const PAGE_BUTTON_STYLES = 'button { margin: 4px; }';

const stateCases: Array<[string, PillTestProps]> = [
  ['default', {}],
  ['focus', FOCUS],
  ['invalid', { isInvalid: true }],
  ['disabled', { isDisabled: true }],
  ['disabled focus', { ...FOCUS, isDisabled: true }],
  ['disabled invalid', { isDisabled: true, isInvalid: true }],
  ['empty', { children: '' }],
];

const tagCases: Array<[string, PillThemeType, PillTestProps]> = [
  ['vip', PillPrimarySmallTheme, { ...VIP_TAG, children: 'VIP' }],
  [
    'partner focus',
    PillPrimarySmallTheme,
    { ...PARTNER_TAG, ...FOCUS, children: 'Partner' },
  ],
  [
    'vip invalid',
    PillPrimarySmallTheme,
    { ...VIP_TAG, children: 'VIP', isInvalid: true },
  ],
  ['channel', SolidTheme, { ...CHANNEL_TAG, children: 'WhatsApp' }],
];

/**
 * Focus and Invalid are drawn by the border only.
 */
const borderCases: Array<[string, PillThemeType, PillTestProps, string]> = [
  ['focus', PillPrimaryTheme, FOCUS, FOCUSED_BORDER],
  ['invalid', PillPrimaryTheme, { isInvalid: true }, INVALID_BORDER],
  [
    'focus invalid',
    PillPrimaryTheme,
    { ...FOCUS, isInvalid: true },
    FOCUSED_BORDER,
  ],
  [
    'disabled focus',
    PillPrimaryTheme,
    { ...FOCUS, isDisabled: true },
    FOCUSED_BORDER,
  ],
  [
    'disabled invalid',
    PillPrimaryTheme,
    { isDisabled: true, isInvalid: true },
    INVALID_BORDER,
  ],
];

/**
 * A layer of a tag paints over a border: the computed style keeps the color
 * of the border then, so these cases read the pixels of the screen.
 */
const screenBorderCases: Array<[string, PillThemeType, PillTestProps, string]> =
  [
    ['pale tag', PillPrimarySmallTheme, VIP_TAG, TAG_BORDER],
    [
      'pale tag focus',
      PillPrimarySmallTheme,
      { ...VIP_TAG, ...FOCUS },
      FOCUSED_BORDER,
    ],
    [
      'pale tag invalid',
      PillPrimarySmallTheme,
      { ...VIP_TAG, isInvalid: true },
      INVALID_BORDER,
    ],
    [
      'solid tag invalid',
      SolidTheme,
      { ...CHANNEL_TAG, isInvalid: true },
      INVALID_BORDER,
    ],
    [
      'solid tag focus',
      SolidTheme,
      { ...CHANNEL_TAG, ...FOCUS },
      FOCUSED_BORDER,
    ],
  ];

/**
 * Pale tags on the background of the theme, whatever is under the pill;
 * a theme with a transparent background shows the parent through the tag.
 */
const TransparentTheme: PillThemeType = {
  ...PillPrimarySmallTheme,
  '--crm-ui-kit-pill-background-color': 'transparent',
};

const screenBackgroundCases: Array<
  [string, PillThemeType, string, Record<Appearance, number[]>]
> = [
  [
    'on white',
    PillPrimarySmallTheme,
    '#ffffff',
    {
      [Appearance.DEFAULT]: [183, 205, 226],
      [Appearance.ALTERNATIVE]: [20, 60, 94],
    },
  ],
  [
    'on grey',
    PillPrimarySmallTheme,
    '#f1f1f1',
    {
      [Appearance.DEFAULT]: [183, 205, 226],
      [Appearance.ALTERNATIVE]: [20, 60, 94],
    },
  ],
  [
    'transparent theme on blue',
    TransparentTheme,
    '#4c8bf7',
    {
      [Appearance.DEFAULT]: [58, 124, 220],
      [Appearance.ALTERNATIVE]: [58, 124, 220],
    },
  ],
];

/**
 * Runs in the browser: returns the color of a pixel of a PNG of an element.
 * `x` and `y` are CSS pixels of the element of the width `width`.
 */
const readPixel = async ({
  src,
  x,
  y,
  width,
}: {
  src: string;
  x: number;
  y: number;
  width: number;
}) => {
  const image = new Image();

  image.src = src;
  await image.decode();

  const canvas = document.createElement('canvas');
  const scale = image.width / width;

  canvas.width = image.width;
  canvas.height = image.height;

  const context = canvas.getContext('2d')!;

  context.drawImage(image, 0, 0);

  return Array.from(
    context.getImageData(Math.floor(x * scale), Math.floor(y * scale), 1, 1)
      .data
  ).slice(0, 3);
};

/**
 * Returns the color of a pixel of the element on the screen.
 */
const readScreenPixel = async (
  page: Page,
  element: Locator,
  x: (width: number) => number,
  y: number
) => {
  const { width } = (await element.boundingBox())!;
  const screenshot = await element.screenshot();

  return page.evaluate(readPixel, {
    src: `data:image/png;base64,${screenshot.toString('base64')}`,
    x: x(width),
    y,
    width,
  });
};

/**
 * Browsers round the blending of the layer differently.
 */
const expectColor = (actual: number[], expected: number[]) => {
  actual.forEach((channel, index) => {
    expect(Math.abs(channel - expected[index])).toBeLessThanOrEqual(1);
  });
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

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'Pill has no platform-specific styles'
);

for (const [themeName, theme] of THEMES) {
  for (const [name, props] of stateCases) {
    test.describe(
      themeName === 'PillPrimaryTheme' ? 'Pill' : 'Pill Small',
      () => {
        test(
          name,
          async ({
            mount,
            appearance,
            setFocusOnElement,
            expectScreenshotClippedToContent,
          }) => {
            await mount(
              <PillPlaygroundItem
                appearance={appearance}
                props={props}
                theme={theme}
              />
            );

            if (props.id === FOCUSABLE_ELEMENT_ID) {
              await setFocusOnElement();
            }

            await expectScreenshotClippedToContent();
          }
        );
      }
    );
  }
}

for (const [name, theme, props] of tagCases) {
  test.describe('Pill Tag Colors', () => {
    test(
      name,
      async ({
        mount,
        appearance,
        setFocusOnElement,
        expectScreenshotClippedToContent,
      }) => {
        await mount(
          <PillPlaygroundItem
            appearance={appearance}
            props={props}
            theme={theme}
          />
        );

        if (props.id === FOCUSABLE_ELEMENT_ID) {
          await setFocusOnElement();
        }

        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const [themeName, theme] of THEMES) {
  test.describe('Pill Ellipsis', () => {
    test(
      themeName,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <PillEllipsisPlaygroundItem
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

test.describe('Pill Measurements', () => {
  for (const [themeName, theme] of THEMES) {
    test(`colors ${themeName}`, async ({ mount, page, appearance }) => {
      await mount(
        <PillPlaygroundItem appearance={appearance} props={{}} theme={theme} />
      );

      const pill = page.getByTestId(TEST_ID);
      const colors = COLORS[appearance];

      await expect(pill).toHaveCSS('border-top-color', colors.border);
      await expect(pill).toHaveCSS('background-color', colors.background);
      await expect(pill).toHaveCSS('opacity', '1');
      await expect(pill.locator('span')).toHaveCSS('color', colors.text);
    });

    for (const [rootName, rootProps] of ROOTS) {
      test(`geometry${rootName} ${themeName}`, async ({
        mount,
        page,
        appearance,
      }) => {
        await mount(
          <PillPlaygroundItem
            appearance={appearance}
            props={rootProps}
            theme={theme}
          />
        );

        const pill = page.getByTestId(TEST_ID);
        const label = pill.locator('span');
        const { height, paddingTop } = SIZES[themeName];
        const { fontSize, lineHeight } = FONTS[themeName];

        await expect(pill).toHaveCSS('border-top-width', '1px');
        await expect(pill).toHaveCSS('border-top-left-radius', '4px');
        await expect(pill).toHaveCSS('padding-top', `${paddingTop}px`);
        await expect(pill).toHaveCSS('padding-left', '5px');
        await expect(label).toHaveCSS('font-size', fontSize);
        await expect(label).toHaveCSS('line-height', lineHeight);
        await expect(label).toHaveCSS('font-weight', '400');

        const offsets = await pill.evaluate((node) => {
          const root = node.getBoundingClientRect();
          const text = node.firstElementChild!.getBoundingClientRect();

          return {
            height: root.height,
            left: text.left - root.left,
            right: root.right - text.right,
            top: text.top - root.top,
            bottom: root.bottom - text.bottom,
          };
        });

        expect(offsets.height).toBe(height);
        expect(offsets.left).toBeCloseTo(TEXT_OFFSET, 1);
        expect(offsets.right).toBeCloseTo(TEXT_OFFSET, 1);
        expect(offsets.top).toBeCloseTo(1 + paddingTop, 1);
        expect(offsets.bottom).toBeCloseTo(1 + paddingTop, 1);
      });
    }

    test(`parent with a scroll ${themeName}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <PillPlaygroundItem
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

  for (const [name, theme, props, color] of borderCases) {
    test(`border ${name}`, async ({
      mount,
      page,
      appearance,
      setFocusOnElement,
    }) => {
      await mount(
        <PillPlaygroundItem
          appearance={appearance}
          props={props}
          theme={theme}
        />
      );

      if (props.id === FOCUSABLE_ELEMENT_ID) {
        await setFocusOnElement();
      }

      const pill = page.getByTestId(TEST_ID);

      await expect(pill).toHaveCSS('border-top-width', '1px');
      await expect(pill).toHaveCSS('border-top-color', color);
    });
  }

  test('focus without an outline', async ({
    mount,
    page,
    appearance,
    setFocusOnElement,
  }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={FOCUS}
        theme={PillPrimaryTheme}
      />
    );
    await setFocusOnElement();

    await expect(page.getByTestId(TEST_ID)).toHaveCSS('outline-style', 'none');
  });

  for (const [name, theme, props, color] of screenBorderCases) {
    test(`border on the screen ${name}`, async ({
      mount,
      page,
      appearance,
      setFocusOnElement,
    }) => {
      await mount(
        <PillPlaygroundItem
          appearance={appearance}
          props={props}
          theme={theme}
        />
      );

      if (props.id === FOCUSABLE_ELEMENT_ID) {
        await setFocusOnElement();
      }

      const pixel = await readScreenPixel(
        page,
        page.getByTestId(TEST_ID),
        (width) => width / 2,
        0
      );

      expect(`rgb(${pixel.join(', ')})`).toBe(color);
    });
  }

  for (const [name, theme, parent, colors] of screenBackgroundCases) {
    test(`tag background on the screen ${name}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <PillPlaygroundItem
          appearance={appearance}
          props={VIP_TAG}
          theme={theme}
        />
      );

      const pill = page.getByTestId(TEST_ID);

      await pill.evaluate((node, color) => {
        node.parentElement!.style.background = color;
      }, parent);

      /**
       * 3 px from the left edge: inside the padding, before the text.
       */
      const pixel = await readScreenPixel(page, pill, () => 3, 10);

      expectColor(pixel, colors[appearance]);
    });
  }

  test('tag color', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ ...VIP_TAG, children: 'VIP' }}
        theme={PillPrimarySmallTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);
    const layer = await pill.evaluate((node) => {
      const { backgroundColor, opacity, top, left } = getComputedStyle(
        node,
        '::before'
      );

      return { backgroundColor, opacity, top, left };
    });

    await expect(pill).toHaveCSS(
      'background-color',
      COLORS[appearance].background
    );
    await expect(pill.locator('span')).toHaveCSS(
      'color',
      COLORS[appearance].text
    );
    expect(layer).toEqual({
      backgroundColor: TAG_BORDER,
      opacity: '0.3',
      top: '-1px',
      left: '-1px',
    });
  });

  test('text color', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ ...CHANNEL_TAG, color: '#10599D' }}
        theme={SolidTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill.locator('span')).toHaveCSS('color', 'rgb(16, 89, 157)');
    await expect(pill).toHaveCSS('border-top-color', TRANSPARENT);
  });

  test('empty color props', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ backgroundColor: '', color: '', borderColor: '' }}
        theme={PillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);
    const colors = COLORS[appearance];

    await expect(pill).toHaveCSS('background-color', colors.background);
    await expect(pill).toHaveCSS('border-top-color', colors.border);
    await expect(pill.locator('span')).toHaveCSS('color', colors.text);
    expect(
      await pill.evaluate((node) => getComputedStyle(node, '::before').content)
    ).toBe('none');
  });

  test('button', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ as: 'button' }}
        theme={PillPrimaryTheme}
      />
    );
    await page.addStyleTag({ content: PAGE_BUTTON_STYLES });

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toHaveCSS('margin-top', '0px');
    await expect(pill).toHaveCSS('cursor', 'pointer');
    await expect(pill).toHaveCSS(
      'background-color',
      COLORS[appearance].background
    );
    await expect(pill.locator('span')).toHaveCSS(
      'color',
      COLORS[appearance].text
    );
  });

  test('button disabled', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ as: 'button', isDisabled: true }}
        theme={PillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toHaveCSS('cursor', 'default');
    await expect(pill).toHaveCSS('opacity', '0.4');
  });

  test('disabled', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ isDisabled: true }}
        theme={PillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toHaveCSS('opacity', '0.4');
    await expect(pill).toHaveCSS('border-top-color', COLORS[appearance].border);
  });

  test('text under the styles of the page', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ style: FONT_STYLE }}
        theme={PillPrimaryTheme}
      />
    );
    await page.addStyleTag({ content: PAGE_STYLES });

    const label = page.getByTestId(TEST_ID).locator('span');
    const { fontSize, lineHeight } = FONTS.PillPrimaryTheme;

    await expect(label).toHaveCSS('color', COLORS[appearance].text);
    await expect(label).toHaveCSS('font-family', /^Arial/);
    await expect(label).toHaveCSS('font-weight', '700');
    await expect(label).toHaveCSS('font-style', 'normal');
    await expect(label).toHaveCSS('font-size', fontSize);
    await expect(label).toHaveCSS('line-height', lineHeight);
  });

  test('italic parent', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={PillPrimaryTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await pill.evaluate((node) => {
      node.parentElement!.style.fontStyle = 'italic';
    });

    await expect(pill.locator('span')).toHaveCSS('font-style', 'normal');
  });

  test('empty pill in a line of text', async ({ mount, page, appearance }) => {
    await mount(
      <PillInlinePlaygroundItem
        appearance={appearance}
        theme={PillPrimaryTheme}
      />
    );

    const getTop = (node: Element) => node.getBoundingClientRect().top;
    const empty = page.getByTestId(TEST_ID);
    const filled = page.locator('p > span').first();

    expect(await empty.evaluate(getTop)).toBe(await filled.evaluate(getTop));
  });

  test('ellipsis', async ({ mount, page, appearance }) => {
    await mount(
      <PillEllipsisPlaygroundItem
        appearance={appearance}
        props={{}}
        theme={PillPrimaryTheme}
      />
    );

    const pills = page.getByTestId(TEST_ID);

    await expect(pills).toHaveCount(4);

    expect(await pills.evaluateAll(measureOverflow)).toEqual(
      Array(4).fill({ isTrimmed: true, isInside: true })
    );
  });
});
