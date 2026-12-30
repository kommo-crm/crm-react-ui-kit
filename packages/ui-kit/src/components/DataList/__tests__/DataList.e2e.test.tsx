import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  DataListHintPlaygroundItem,
  DataListLongTextPlaygroundItem,
  DataListLongWordPlaygroundItem,
  DataListHintWordPlaygroundItem,
  DataListOwnClassPlaygroundItem,
  DataListPrimaryPlaygroundItem,
  DataListTruncatedPlaygroundItem,
  DataListValuesPlaygroundItem,
  type DataListHintTestProps,
  type DataListItemTestProps,
} from './DataList.e2e-playground';

export const combinations = multiCartesian<DataListItemTestProps>([
  {
    isDisabled: [false, true],
  },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('DataList Primary', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <DataListPrimaryPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('DataList Truncated', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <DataListTruncatedPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

const ITEM_HEIGHT = 32;
const TERM_LINE_HEIGHT = 32;
const TERM_WIDTH_RATIO = 0.3837;
const TERM_SPACING = 15;
const HINT_LINE_HEIGHT = 15;
const HINT_SPACING = 4;

/**
 * `evaluateAll` does not wait for the elements, and React renders them after
 * `mount` returns.
 */
const waitForRows = (page: Page) =>
  expect(page.locator('dl > div').first()).toBeVisible();

/**
 * Returns the boxes of the rows and of what they hold, in CSS pixels.
 */
const measureRows = async (page: Page) => {
  await waitForRows(page);
  await page.evaluate(() => document.fonts.ready);

  return page.locator('dl > div').evaluateAll((rows) => {
    const measure = (element: Element) => {
      const { top, bottom, left, right, width, height } =
        element.getBoundingClientRect();

      return { top, bottom, left, right, width, height };
    };

    return rows.map((row) => {
      const [value, hint] = row.querySelectorAll('dd');

      return {
        ...measure(row),
        name: row.querySelector('dt')!.textContent,
        term: measure(row.querySelector('dt')!),
        value: measure(value),
        content: measure(value.firstElementChild ?? value),
        hint: hint && {
          ...measure(hint),
          /**
           * The font is higher than the line and sticks out of the last one
           * by a pixel or two.
           */
          isTrimmed:
            hint.scrollWidth > hint.clientWidth ||
            hint.scrollHeight > hint.clientHeight + 2,
        },
      };
    });
  });
};

const readOpacities = async (page: Page) => {
  await waitForRows(page);

  return page
    .locator('dl > div > *')
    .evaluateAll((parts) =>
      parts.map((part) => getComputedStyle(part).opacity)
    );
};

/**
 * The whole text of the hint in the playground.
 */
const HINT_LINES = 4;

/**
 * Props of the hint and the number of its visible lines.
 */
const HINT_CASES: Array<[DataListHintTestProps, number]> = [
  [{}, HINT_LINES],
  [{ isEllipsis: true }, 1],
  [{ maxRows: 2 }, 2],
];

test.describe('DataList Long Value', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'The layout has no platform-specific styles'
  );

  test('text', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <DataListLongTextPlaygroundItem appearance={appearance} props={{}} />
    );

    const [before, long, after] = await measureRows(page);

    /**
     * Three lines of 20px with the padding of the text.
     */
    expect(long.content.height).toBe(72);
    expect(long.height).toBe(72);
    expect(long.top).toBe(before.bottom);
    expect(after.top).toBe(long.bottom);
    expect(long.content.top).toBeGreaterThanOrEqual(long.top);
    expect(long.content.bottom).toBeLessThanOrEqual(long.bottom);
    expect(long.term.top).toBe(long.top);
    expect(long.term.height).toBe(TERM_LINE_HEIGHT);
    expect([before.height, after.height]).toEqual([ITEM_HEIGHT, ITEM_HEIGHT]);

    await expectScreenshotClippedToContent();
  });

  test('word', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <DataListLongWordPlaygroundItem appearance={appearance} props={{}} />
    );

    const [before, long, after] = await measureRows(page);

    expect(long.content.right).toBeLessThanOrEqual(long.right);
    expect(long.height).toBeGreaterThan(ITEM_HEIGHT);
    expect(long.top).toBe(before.bottom);
    expect(after.top).toBe(long.bottom);

    await expectScreenshotClippedToContent();
  });
});

for (const [props, lines] of HINT_CASES) {
  test.describe('DataList Hint', () => {
    test.skip(
      ({ platform, browserName }) =>
        platform !== Platform.WEB || browserName !== 'chromium',
      'The layout has no platform-specific styles'
    );

    test(
      prettyProps(props) || 'default',
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <DataListHintPlaygroundItem appearance={appearance} props={props} />
        );

        const [row, next] = await measureRows(page);

        expect(row.hint.height).toBe(lines * HINT_LINE_HEIGHT + HINT_SPACING);
        expect(row.hint.isTrimmed).toBe(lines < HINT_LINES);
        expect(row.hint.top).toBe(row.top + ITEM_HEIGHT);
        expect(row.hint.left).toBe(row.value.left);
        expect(next.top).toBe(row.hint.bottom);

        await expectScreenshotClippedToContent();
      }
    );
  });
}

/**
 * The colors do not change the sizes, so one appearance is enough.
 */
test.describe('DataList Measurements', () => {
  test.skip(
    ({ platform, appearance }) =>
      platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
    'The layout has no platform-specific styles'
  );

  test('every value of one line keeps the row at the minimum height', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <DataListValuesPlaygroundItem
        appearance={appearance}
        props={{ width: 600 }}
      />
    );

    const rows = await measureRows(page);

    expect(rows).toHaveLength(8);
    expect(rows.map(({ name, height }) => [name, height])).toEqual(
      rows.map(({ name }) => [name, ITEM_HEIGHT])
    );

    /**
     * A value lower than the row stands in the middle.
     */
    for (const { top, height, value } of rows) {
      expect(
        Math.abs(value.top + value.height / 2 - (top + height / 2))
      ).toBeLessThanOrEqual(0.5);
    }
  });

  for (const width of [600, 340, 240]) {
    test(`the columns keep their shares in a list of ${width}px`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <DataListValuesPlaygroundItem
          appearance={appearance}
          props={{ width }}
        />
      );

      const rows = await measureRows(page);

      expect(rows).toHaveLength(8);

      for (const row of rows) {
        const termColumn = width * TERM_WIDTH_RATIO;

        expect(row.width).toBe(width);
        expect(row.value.left - row.left).toBeCloseTo(termColumn, 1);
        expect(row.value.width).toBeCloseTo(width - termColumn, 1);
        expect(row.term.width).toBeLessThanOrEqual(termColumn + 0.1);
      }

      await expect(page.locator('dt').first()).toHaveCSS(
        'padding-right',
        `${TERM_SPACING}px`
      );
    });
  }

  test('a long word in the hint wraps inside its column', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <DataListHintWordPlaygroundItem appearance={appearance} props={{}} />
    );

    const [row] = await measureRows(page);

    expect(row.hint.height).toBeGreaterThan(HINT_LINE_HEIGHT + HINT_SPACING);
    expect(row.hint.right).toBeLessThanOrEqual(row.right);
    expect(row.hint.isTrimmed).toBe(false);
  });

  test('one class of the consumer overrides the opacity of a disabled row', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <DataListOwnClassPlaygroundItem appearance={appearance} props={{}} />
    );

    /**
     * The term, the value and the hint of each row.
     */
    expect(await readOpacities(page)).toEqual([
      '0.6',
      '1',
      '0.6',
      '0.9',
      '1',
      '0.9',
    ]);
  });
});
