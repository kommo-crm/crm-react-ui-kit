import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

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
  PillPlaygroundItem,
} from './Pill.e2e-playground';

type PillTestProps = Partial<PillProps>;

type PillThemeName = 'PillPrimaryTheme' | 'PillPrimarySmallTheme';

const TEST_ID = 'pill';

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
 * The button has the geometry of the `<span>`: the names keep the existing cases.
 */
const TAGS: Array<[string, PillTestProps]> = [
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

const stateCases: Array<[string, PillTestProps]> = [
  ['default', {}],
  ['focus', FOCUS],
  ['invalid', { isInvalid: true }],
  ['disabled', { isDisabled: true }],
  ['disabled focus', { ...FOCUS, isDisabled: true }],
  ['disabled invalid', { isDisabled: true, isInvalid: true }],
  ['empty', { children: '' }],
  ['button', { as: 'button' }],
  ['button disabled', { as: 'button', isDisabled: true }],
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
  ['tag', PillPrimarySmallTheme, VIP_TAG, TAG_BORDER],
  [
    'tag focus',
    PillPrimarySmallTheme,
    { ...VIP_TAG, ...FOCUS },
    FOCUSED_BORDER,
  ],
  [
    'tag invalid',
    PillPrimarySmallTheme,
    { ...VIP_TAG, isInvalid: true },
    INVALID_BORDER,
  ],
];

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

    for (const [tagName, tagProps] of TAGS) {
      test(`geometry${tagName} ${themeName}`, async ({
        mount,
        page,
        appearance,
      }) => {
        await mount(
          <PillPlaygroundItem
            appearance={appearance}
            props={tagProps}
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
      await expect(pill).toHaveCSS('outline-style', 'none');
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

    await expect(pill).toHaveCSS('background-color', TRANSPARENT);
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
        props={CHANNEL_TAG}
        theme={SolidTheme}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill.locator('span')).toHaveCSS('color', 'rgb(54, 59, 68)');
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
