import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';
import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { type PillProps } from '..';

import {
  PillOverflowPlaygroundItem,
  PillPlaygroundItem,
} from './Pill.e2e-playground';

type PillTestProps = Partial<PillProps>;

const TEST_ID = 'pill';

const VALUE_BACKGROUND = 'rgba(134, 192, 252, 0.3)';
const VALUE_BORDER = 'rgb(134, 192, 252)';

const FOCUSED_BORDER = 'rgb(19, 117, 171)';
const INVALID_BORDER = 'rgb(243, 117, 117)';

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

const SIZES = {
  s: { height: 20, fontSize: '13px', lineHeight: '18px' },
  m: { height: 24, fontSize: '15px', lineHeight: '20px' },
};

/** Has marks above and below the line. */
const TALL_TEXT = 'ที่นี่ปู่ผู้ใหญ่';

/** The page of the tests has `PT Sans` itself, so another font is checked. */
const FONT_STYLE = {
  '--crm-ui-kit-pill-font': 'Arial',
  '--crm-ui-kit-pill-font-weight': '700',
} as React.CSSProperties;

const PAGE_STYLES = `
  * { font-family: serif; font-weight: 300; }
  span { font-size: 20px; line-height: 30px; color: red; }
`;

/** 1px of the border and 5px of the padding. */
const TEXT_OFFSET = 6;

const combinations = multiCartesian<PillTestProps>([
  { size: ['s', 'm'] },
  { size: ['s', 'm'], isFocused: [true] },
  { size: ['s', 'm'], isInvalid: [true] },
  { size: ['s', 'm'], isDisabled: [true] },
  { children: [''] },
]);

const colorCombinations = multiCartesian<PillTestProps>([
  {
    size: ['s'],
    backgroundColor: [VALUE_BACKGROUND],
    borderColor: [VALUE_BORDER],
  },
  {
    backgroundColor: ['#10599d'],
    borderColor: ['#10599d'],
    textColor: ['#ffffff'],
  },
]);

const overflowCombinations = multiCartesian<PillTestProps>([
  { size: ['s', 'm'] },
]);

const borderCases: Array<[PillTestProps, string]> = [
  [{ isFocused: true }, FOCUSED_BORDER],
  [{ isInvalid: true }, INVALID_BORDER],
  [{ isInvalid: true, isFocused: true }, FOCUSED_BORDER],
  [{ borderColor: VALUE_BORDER }, VALUE_BORDER],
  [{ borderColor: VALUE_BORDER, isFocused: true }, FOCUSED_BORDER],
  [{ borderColor: VALUE_BORDER, isInvalid: true }, INVALID_BORDER],
  [{ borderColor: 'not-a-color', isFocused: true }, FOCUSED_BORDER],
  [{ borderColor: 'not-a-color', isInvalid: true }, INVALID_BORDER],
  [{ isDisabled: true, isFocused: true }, FOCUSED_BORDER],
  [{ isDisabled: true, isInvalid: true }, INVALID_BORDER],
];

/** Runs in the browser. */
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

for (const props of combinations) {
  test.describe('Pill', () => {
    test(
      prettyProps(props),
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <PillPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of colorCombinations) {
  test.describe('Pill Value Colors', () => {
    test(
      prettyProps(props),
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <PillPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of overflowCombinations) {
  test.describe('Pill Overflow', () => {
    test(
      prettyProps(props),
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <PillOverflowPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test.describe('Pill Measurements', () => {
  test('default', async ({ mount, page, appearance }) => {
    await mount(<PillPlaygroundItem appearance={appearance} props={{}} />);

    const pill = page.getByTestId(TEST_ID);
    const label = pill.locator('span');
    const colors = COLORS[appearance];

    await expect(pill).toHaveCSS('border-top-width', '1px');
    await expect(pill).toHaveCSS('border-top-left-radius', '4px');
    await expect(pill).toHaveCSS('border-top-color', colors.border);
    await expect(pill).toHaveCSS('background-color', colors.background);
    await expect(pill).toHaveCSS('opacity', '1');

    await expect(label).toHaveCSS('color', colors.text);
    await expect(label).toHaveCSS('font-family', /PT Sans/);
    await expect(label).toHaveCSS('font-weight', '400');
  });

  for (const size of ['s', 'm'] as const) {
    test(`size ${size}`, async ({ mount, page, appearance }) => {
      await mount(
        <PillPlaygroundItem appearance={appearance} props={{ size }} />
      );

      const pill = page.getByTestId(TEST_ID);
      const label = pill.locator('span');
      const { height, fontSize, lineHeight } = SIZES[size];

      await expect(label).toHaveCSS('font-size', fontSize);
      await expect(label).toHaveCSS('line-height', lineHeight);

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
      expect(offsets.top).toBeCloseTo(offsets.bottom, 1);
    });
  }

  for (const size of ['s', 'm'] as const) {
    test(`parent with a scroll, size ${size}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <PillPlaygroundItem
          appearance={appearance}
          props={{ size, children: TALL_TEXT }}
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

  for (const [props, color] of borderCases) {
    test(`border ${prettyProps(props)}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(<PillPlaygroundItem appearance={appearance} props={props} />);

      const pill = page.getByTestId(TEST_ID);

      await expect(pill).toHaveCSS('border-top-width', '1px');
      await expect(pill).toHaveCSS('border-top-color', color);
    });
  }

  test('border with an unknown color', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ borderColor: 'not-a-color' }}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toHaveCSS('border-top-width', '1px');
    await expect(pill).toHaveCSS('border-top-color', COLORS[appearance].text);
  });

  test('disabled', async ({ mount, page, appearance }) => {
    await mount(
      <PillPlaygroundItem
        appearance={appearance}
        props={{ isDisabled: true }}
      />
    );

    const pill = page.getByTestId(TEST_ID);

    await expect(pill).toHaveCSS('opacity', '0.4');
    await expect(pill).toHaveCSS('pointer-events', 'auto');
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
      />
    );
    await page.addStyleTag({ content: PAGE_STYLES });

    const label = page.getByTestId(TEST_ID).locator('span');
    const { fontSize, lineHeight } = SIZES.m;

    await expect(label).toHaveCSS('color', COLORS[appearance].text);
    await expect(label).toHaveCSS('font-family', /^Arial/);
    await expect(label).toHaveCSS('font-weight', '700');
    await expect(label).toHaveCSS('font-size', fontSize);
    await expect(label).toHaveCSS('line-height', lineHeight);
  });

  test('overflow', async ({ mount, page, appearance }) => {
    await mount(
      <PillOverflowPlaygroundItem appearance={appearance} props={{}} />
    );

    const pills = page.getByTestId(TEST_ID);

    await expect(pills).toHaveCount(4);

    expect(await pills.evaluateAll(measureOverflow)).toEqual(
      Array(4).fill({ isTrimmed: true, isInside: true })
    );
  });
});
