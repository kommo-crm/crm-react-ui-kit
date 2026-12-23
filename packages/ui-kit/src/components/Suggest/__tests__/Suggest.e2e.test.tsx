import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { loadFonts, waitForFrames } from '@ui-kit/tests/e2e/page';

import {
  LIST_TEST_ID,
  NEXT_TEST_ID,
  type SuggestTestProps,
  VALUE_TEST_ID,
} from './Suggest.e2e-constants';
import {
  SuggestDisabledOnRequest,
  SuggestPlaygroundItem,
  SuggestTabOrder,
} from './Suggest.e2e-playground';

test.beforeEach(({ page }) => loadFonts(page));

const getField = (page: Page) => page.getByRole('combobox');

const getList = (page: Page) => page.getByTestId(LIST_TEST_ID);

const getOption = (page: Page, name: string) =>
  page.getByRole('option', { name, exact: true });

const getBox = async (locator: ReturnType<typeof getField>) => {
  const box = await locator.boundingBox();

  if (!box) {
    throw new Error('The element is not on the page');
  }

  return box;
};

/**
 * Frame of the field: the list is attached to it.
 */
const getFrame = (page: Page) => getField(page).locator('xpath=..');

interface SnapshotCase {
  props: SuggestTestProps;
  /**
   * Keys to press after a click on the field.
   */
  keys?: string[];
  text?: string;
  isClosed?: boolean;
}

const SNAPSHOT_CASES: Record<string, SnapshotCase> = {
  'closed': { props: { value: 'Contoso' }, isClosed: true },
  'disabled': { props: { value: 'Contoso', isDisabled: true }, isClosed: true },
  'opened': { props: {} },
  'opened with an icon': { props: { hasIcon: true } },
  'selected': { props: { value: 'Fabrikam' } },
  'invalid': { props: { isInvalid: true } },
  'inline': { props: { field: 'inline' } },
  'groups': { props: { hasGroups: true } },
  'end of groups': { props: { hasGroups: true }, keys: ['ArrowUp'] },
  'stacked titles': { props: { hasGroups: true, stickyTitles: 'stack' } },
  'color of a title': { props: { hasGroups: true, titleColor: '#ffce5a' } },
  'highlight': { props: { isHighlightEnabled: true }, text: 'har' },
  'autocomplete': { props: { isAutocompleteEnabled: true }, text: 'no' },
  'autocomplete of an empty field': { props: { isAutocompleteEnabled: true } },
  'autocomplete of an inline field': {
    props: { isAutocompleteEnabled: true, field: 'inline' },
    text: 'no',
  },
  'loading': {
    props: { state: 'loading', hasIcon: true },
    text: 'no',
  },
  'nothing found': { props: {}, text: 'zzz' },
  'error': { props: { state: 'error' } },
  'error in a narrow field': { props: { state: 'error', width: 130 } },
  'elements': { props: { hasElements: true } },
  'long text': { props: { hasLongText: true, width: 200 } },
  'long title': { props: { hasLongText: true, hasGroups: true, width: 200 } },
};

test.describe('Suggest', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The component has no platform-specific styles'
  );

  for (const [name, { props, keys = [], text, isClosed }] of Object.entries(
    SNAPSHOT_CASES
  )) {
    test(
      name,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SuggestPlaygroundItem appearance={appearance} props={props} />
        );

        if (!isClosed) {
          await getField(page).click();
        }

        if (text) {
          await page.keyboard.type(text);
        }

        for (const key of keys) {
          await page.keyboard.press(key);
        }

        await page.mouse.move(0, 0);
        await waitForFrames(page);
        await expectScreenshotClippedToContent();
      }
    );
  }

  test('hovered title', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasGroups: true }}
      />
    );
    await getField(page).click();
    await page.getByText('Contact', { exact: true }).hover();
    await expectScreenshotClippedToContent();
  });
});

test.describe('Suggest Behaviour', () => {
  test.skip(
    ({ platform, appearance }) =>
      platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
    'Keys, clicks and places do not depend on the colors'
  );

  test('the list has the width of the field and keeps the gap', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem appearance={appearance} props={{ width: 217 }} />
    );
    await getField(page).click();

    const frame = await getBox(getFrame(page));
    const list = await getBox(getList(page));

    expect(frame.width).toBe(217);
    expect(list.width).toBeCloseTo(217, 0);
    expect(list.x).toBeCloseTo(frame.x, 0);
    expect(list.y - frame.y - frame.height).toBeCloseTo(2, 0);
    expect(list.height).toBeCloseTo(300, 0);
  });

  test('the list opens at the top without a place below and stays there', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 500, height: 480 });
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ offsetTop: 360 }}
      />
    );
    await getField(page).click();

    const getGap = async () => {
      const frame = await getBox(getFrame(page));
      const list = await getBox(getList(page));

      return Math.round(frame.y - list.y - list.height);
    };

    await expect.poll(getGap).toBe(2);

    /**
     * One option would fit below, the list does not jump over the field.
     */
    await page.keyboard.type('contoso');
    await expect(page.getByRole('option')).toHaveCount(1);
    await expect.poll(getGap).toBe(2);
  });

  test('the arrows show every option of the groups', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasGroups: true }}
      />
    );
    await getField(page).click();

    const isActiveVisible = () =>
      getField(page).evaluate((field) => {
        const id = field.getAttribute('aria-activedescendant') ?? '';
        const option = document.getElementById(id);

        if (!option) {
          return 'no highlight';
        }

        const { left, top, bottom } = option.getBoundingClientRect();

        return [top + 1, bottom - 1].every((y) =>
          option.contains(document.elementFromPoint(left + 30, y))
        );
      });

    for (const key of ['ArrowDown', 'ArrowUp']) {
      for (let step = 0; step < 11; step += 1) {
        await page.keyboard.press(key);
        await expect.poll(isActiveVisible).toBe(true);
      }
    }
  });

  test('a click selects an option and leaves the focus in the field', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SuggestPlaygroundItem appearance={appearance} props={{}} />);
    await getField(page).click();
    await getOption(page, 'Acme Inc').click();

    await expect(getField(page)).toHaveValue('Acme Inc');
    await expect(getField(page)).toBeFocused();
    await expect(getList(page)).toHaveCount(0);
  });

  test('a drag of the scrollbar leaves the list open', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SuggestPlaygroundItem appearance={appearance} props={{}} />);
    await getField(page).click();

    const list = await getBox(getList(page));

    await page.mouse.move(list.x + list.width - 5, list.y + 20);
    await page.mouse.down();
    await page.mouse.move(list.x + list.width - 5, list.y + 120);
    await page.mouse.up();

    await expect(getOption(page, 'Fabrikam')).toBeInViewport();
    await expect(getField(page)).toBeFocused();
  });

  test('a press on the icon does not end the edit', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasIcon: true, value: 'Contoso' }}
      />
    );
    await getField(page).click();
    await page.keyboard.press('Backspace');
    await getFrame(page).locator('svg').click();

    await expect(getField(page)).toBeFocused();
    await expect(getField(page)).toHaveValue('Contos');

    await page.keyboard.press('Escape');
    await expect(getField(page)).toHaveValue('Contoso');
  });

  for (const field of ['input', 'inline'] as const) {
    test(`the completion of ${field} continues the typed text`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ field, isAutocompleteEnabled: true }}
        />
      );
      await getField(page).click();
      await page.keyboard.type('Nor');

      const getClip = async () => {
        const { x, y, height } = await getBox(getField(page));

        return { x, y: y + 2, width: 160, height: height - 4 };
      };

      /**
       * The color is the only difference between the completed text and the
       * same text typed by the user.
       */
      await page.addStyleTag({
        content: 'input, span[aria-hidden] { color: #000 !important }',
      });
      await expect(page.locator('span[aria-hidden="true"]')).toHaveText(
        'Northwind Traders'
      );

      const completed = await page.screenshot({ clip: await getClip() });

      await page.keyboard.press('Enter');
      await expect(getField(page)).toHaveValue('Northwind Traders');

      const typed = await page.screenshot({ clip: await getClip() });

      const difference = await page.evaluate(
        async (images) => {
          const [first, second] = await Promise.all(
            images.map(async (image) => {
              const element = new Image();

              element.src = `data:image/png;base64,${image}`;
              await element.decode();

              const canvas = document.createElement('canvas');

              canvas.width = element.width;
              canvas.height = element.height;

              const context = canvas.getContext('2d');

              context?.drawImage(element, 0, 0);

              return (
                context?.getImageData(0, 0, element.width, element.height)
                  .data ?? []
              );
            })
          );

          const getRows = (data: ArrayLike<number>) => {
            const width = images.length && data.length / 4;
            const rows = new Set<number>();

            for (let pixel = 0; pixel < width; pixel += 1) {
              if (data[pixel * 4] < 128) {
                rows.add(Math.floor(pixel / 160));
              }
            }

            return [Math.min(...rows), Math.max(...rows)];
          };

          return { completed: getRows(first), typed: getRows(second) };
        },
        [completed.toString('base64'), typed.toString('base64')]
      );

      expect(difference.completed).toEqual(difference.typed);
    });
  }

  test('a field disabled during a request opens again with the focus', async ({
    mount,
    page,
  }) => {
    await mount(<SuggestDisabledOnRequest />);
    await getField(page).click();
    await page.keyboard.press('Enter');

    await expect(getField(page)).toBeDisabled();
    await expect(getList(page)).toHaveCount(0);
    await expect(getField(page)).toBeEnabled();
    await expect(getField(page)).toBeFocused();
    await expect(getList(page)).toBeVisible();
    await expect(page.getByTestId(VALUE_TEST_ID)).toHaveText(
      'Northwind Traders'
    );
  });

  for (const hasNext of [true, false]) {
    test(`Tab goes through the row with an error ${hasNext ? 'to the next field' : 'and leaves the last field'}`, async ({
      mount,
      page,
    }) => {
      await mount(<SuggestTabOrder hasNext={hasNext} />);
      await getField(page).click();

      const button = page.getByRole('button', { name: 'Try again' });

      await button.waitFor();
      await page.keyboard.press('Tab');
      await expect(button).toBeFocused();

      await page.keyboard.press('Shift+Tab');
      await expect(getField(page)).toBeFocused();
      await expect(button).toBeVisible();

      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(getList(page)).toHaveCount(0);

      if (hasNext) {
        await expect(page.getByTestId(NEXT_TEST_ID)).toBeFocused();
      }
    });
  }
});
