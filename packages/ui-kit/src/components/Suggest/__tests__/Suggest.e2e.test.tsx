import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { loadFonts, waitForFrames } from '@ui-kit/tests/e2e/page';

import {
  ANSWER_EVENT,
  LIST_TEST_ID,
  LONG_TEXTS,
  NEXT_TEST_ID,
  PORTION_DELAY,
  type SuggestTestProps,
  VALUE_TEST_ID,
} from './Suggest.e2e-constants';
import {
  PlainFields,
  SuggestDisabledOnRequest,
  SuggestPlaygroundItem,
  SuggestRetry,
} from './Suggest.e2e-playground';

test.beforeEach(({ page }) => loadFonts(page));

const getField = (page: Page) =>
  page.locator(':is(input, textarea)[aria-label="Company"]');

const getList = (page: Page) => page.getByTestId(LIST_TEST_ID);

/**
 * Part of the list that scrolls.
 */
const getViewport = (page: Page) =>
  getList(page).locator('[class*="viewport"]').first();

const getOption = (page: Page, name: string) =>
  page.getByRole('option', { name, exact: true });

/**
 * `Input` focuses its field once more in the frame after a press. A key pressed
 * before that frame would move the focus only for a moment.
 */
const clickField = async (page: Page) => {
  await getField(page).click();
  await waitForFrames(page);
};

/**
 * Radix scrolls by the thumb only after it has measured the list, later than
 * the kit draws the thumb. Until then a drag leaves the list where it is.
 */
const expectThumbReady = (page: Page) =>
  expect(getList(page).locator('[class*="thumb"]')).toHaveAttribute(
    'data-state',
    'visible'
  );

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
  /**
   * Props of the example.
   */
  props: SuggestTestProps;
  /**
   * Keys to press after a click on the field.
   */
  keys?: string[];
  /**
   * Text to type after the click.
   */
  text?: string;
  /**
   * Flag, the case shows a field without the list.
   */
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
  'long value': {
    props: { value: LONG_TEXTS[0], width: 200 },
    isClosed: true,
  },
  'row that creates': { props: { canCreate: true }, text: 'zzz' },
  'long title': { props: { hasLongText: true, hasGroups: true, width: 200 } },
  'error at the right': { props: { isInvalid: true, isErrorAtRight: true } },
  'hidden placeholder': { props: { isPlaceholderHidden: true } },
  'text area': { props: { field: 'area' } },
  'text area with an error': { props: { field: 'area', isInvalid: true } },
  'text area while loading': {
    props: { field: 'area', state: 'loading', text: LONG_TEXTS.join(' ') },
    isClosed: true,
  },
  'own field with a completion': {
    props: { field: 'own', isAutocompleteEnabled: true },
    text: 'no',
  },
  'next portion': {
    props: { isLoadingMore: true },
    keys: ['ArrowUp'],
  },
  'groups without a title': {
    props: { hasGroups: true, untitledGroups: [0] },
  },
  'stacked titles and a group without a title': {
    props: { hasGroups: true, untitledGroups: [0], stickyTitles: 'stack' },
    keys: ['ArrowUp'],
  },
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

  for (const [name, titleColor] of [
    ['hovered title', undefined],
    ['hovered title with a color', '#ffce5a'],
  ] as const) {
    test(
      name,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SuggestPlaygroundItem
            appearance={appearance}
            props={{ hasGroups: true, titleColor }}
          />
        );
        test.skip(
          !(await page.evaluate(() => matchMedia('(hover: hover)').matches)),
          'The browser has no mouse here, so the title has no hover'
        );
        await getField(page).click();

        const title = getList(page).locator(
          `[title="${titleColor ? 'Leads' : 'Contact'}"]`
        );

        await title.hover();
        await expect(title).toHaveCSS('background-image', /linear-gradient/);
        await expectScreenshotClippedToContent();
      }
    );
  }
});

const COLORS = {
  [Appearance.DEFAULT]: {
    text: 'rgb(54, 59, 68)',
    completion: 'rgb(181, 181, 181)',
    background: 'rgb(255, 255, 255)',
    border: 'rgb(197, 197, 197)',
    active: 'rgb(245, 245, 245)',
  },
  [Appearance.ALTERNATIVE]: {
    text: 'rgb(242, 242, 242)',
    completion: 'rgb(105, 118, 141)',
    background: 'rgb(21, 48, 67)',
    border: 'rgb(89, 102, 131)',
    active: 'rgb(15, 34, 49)',
  },
};

/**
 * Color of the text on the backgrounds that both themes share.
 */
const DARK_TEXT = 'rgb(54, 59, 68)';

test.describe('Suggest Measurements', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The component has no platform-specific styles'
  );

  test('the list and an option', async ({ mount, page, appearance }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ isAutocompleteEnabled: true, isHighlightEnabled: true }}
      />
    );
    await getField(page).click();
    await page.keyboard.type('n');

    const colors = COLORS[appearance];
    const list = getList(page);
    const active = getOption(page, 'Northwind Traders');
    const mark = active.locator('mark');

    await expect(list).toHaveCSS('border-top-width', '1px');
    await expect(list).toHaveCSS('border-top-color', colors.border);
    await expect(list).toHaveCSS('border-top-left-radius', '4px');
    await expect(list).toHaveCSS('background-color', colors.background);
    await expect(list).toHaveCSS(
      'box-shadow',
      'rgba(0, 0, 0, 0.1) 0px 14px 24px 1px'
    );

    await expect(active).toHaveCSS('background-color', colors.active);
    await expect(active).toHaveCSS('color', colors.text);
    await expect(active).toHaveCSS('font-size', '15px');
    await expect(active).toHaveCSS('line-height', '20px');
    await expect(active).toHaveCSS('font-weight', '400');
    await expect(active).toHaveCSS('padding', '8px 10px');
    await expect(mark).toHaveCSS('background-color', 'rgb(242, 240, 173)');
    await expect(mark).toHaveCSS('color', DARK_TEXT);
    await expect(page.locator('span[aria-hidden="true"]')).toHaveCSS(
      'color',
      colors.completion
    );

    const listBox = await getBox(list);
    const optionBox = await getBox(active);

    expect(optionBox.height).toBeCloseTo(36, 1);
    expect(optionBox.width).toBeCloseTo(298, 1);
    expect(optionBox.y - listBox.y).toBeCloseTo(1, 1);
  });

  test('a title', async ({ mount, page, appearance }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasGroups: true }}
      />
    );
    await getField(page).click();

    const title = getList(page).locator('[title="Contact"]');

    await expect(title).toHaveCSS('background-color', 'rgb(153, 204, 255)');
    await expect(title).toHaveCSS('color', DARK_TEXT);
    await expect(title).toHaveCSS('font-family', /PT Sans Caption/);
    await expect(title).toHaveCSS('font-size', '12px');
    await expect(title).toHaveCSS('line-height', '15px');
    await expect(title).toHaveCSS('font-weight', '700');
    await expect(title).toHaveCSS('letter-spacing', '1px');
    await expect(title).toHaveCSS('text-transform', 'uppercase');
    await expect(title).toHaveCSS('padding', '0px 10px');
    expect((await getBox(title)).height).toBeCloseTo(36, 1);
  });

  for (const [titleColor, expected] of [
    ['#ffce5a', 'rgb(255, 206, 90)'],
    ['rgb(135, 242, 192)', 'rgb(135, 242, 192)'],
    ['var(--crm-ui-kit-color-primrose)', 'rgb(242, 240, 173)'],
  ]) {
    test(`the color ${titleColor} of a title`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ hasGroups: true, titleColor }}
        />
      );
      await getField(page).click();

      await expect(getList(page).locator('[title="Leads"]')).toHaveCSS(
        'background-color',
        expected
      );
    });
  }

  for (const [name, props, text] of [
    ['nothing found', {}, 'zzz'],
    ['an error', { state: 'error' }, ''],
  ] as const) {
    test(`the row: ${name}`, async ({ mount, page, appearance }) => {
      await mount(
        <SuggestPlaygroundItem appearance={appearance} props={props} />
      );
      await getField(page).click();
      await page.keyboard.type(text);

      const row = getList(page).locator('[role="status"], [role="alert"]');
      const rowBox = await getBox(row);
      const textBox = await getBox(row.locator('> span'));

      expect(rowBox.height).toBeCloseTo(36, 1);
      expect(textBox.x - rowBox.x).toBeCloseTo(10, 1);
      await expect(row).toHaveCSS('font-size', '15px');
      await expect(row).toHaveCSS('line-height', '20px');
    });
  }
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

  for (const [name, props] of [
    ['of the groups', {}],
    ['with a group without a title', { untitledGroups: [0] }],
    ['between the titles of a stack', { stickyTitles: 'stack' }],
    [
      'of a stack with groups without a title',
      { stickyTitles: 'stack', untitledGroups: [0, 2] },
    ],
  ] as const) {
    test(`the arrows show every option ${name}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ ...props, hasGroups: true }}
        />
      );
      await getField(page).click();

      const getActive = () =>
        getField(page).getAttribute('aria-activedescendant');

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
          const previous = await getActive();

          await page.keyboard.press(key);
          await expect.poll(getActive).not.toBe(previous);
          await expect.poll(isActiveVisible).toBe(true);
        }
      }
    });
  }

  for (const hasGroups of [false, true]) {
    test(`a narrow list does not scroll sideways${hasGroups ? ', groups' : ''}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ width: 150, hasLongText: true, hasGroups }}
        />
      );
      await getField(page).click();
      await expect(getList(page)).toBeVisible();
      expect((await getBox(getList(page))).width).toBe(150);

      const { scrollWidth, clientWidth } = await getViewport(page).evaluate(
        (viewport) => ({
          scrollWidth: viewport.scrollWidth,
          clientWidth: viewport.clientWidth,
        })
      );

      expect(scrollWidth).toBe(clientWidth);
    });
  }

  for (const state of [undefined, 'loading'] as const) {
    test(`the list of an inline field is as wide as the field, ${state ?? 'an icon'}`, async ({
      mount,
      page,
      appearance,
    }) => {
      const props = { field: 'inline', width: 200 } as const;
      const component = await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ ...props, hasIcon: state === undefined }}
        />
      );

      await getField(page).click();
      await expect(getList(page)).toBeVisible();

      /**
       * The open list keeps the previous options while the next ones load.
       */
      await component.update(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ ...props, state, hasIcon: state === undefined }}
        />
      );
      await expect
        .poll(async () => (await getBox(getFrame(page))).width)
        .toBeLessThan(200);
      await expect
        .poll(async () => (await getBox(getList(page))).width)
        .toBe(200);
    });
  }

  test('the completion follows the arrows and needs the start of a text', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ isAutocompleteEnabled: true }}
      />
    );
    await getField(page).click();
    await page.keyboard.type('no');

    const completion = page.locator('span[aria-hidden="true"]');

    await expect(completion).toHaveText('northwind Traders');
    await page.keyboard.press('ArrowDown');
    await expect(completion).toHaveText('nova Logistics');

    await getField(page).fill('harbor');
    await expect(getOption(page, 'Blue Harbor')).toBeVisible();
    await expect(completion).toHaveCount(0);
  });

  test('a completion of a text longer than the field is hidden', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ width: 200, hasLongText: true, isAutocompleteEnabled: true }}
      />
    );
    await getField(page).click();
    await page.keyboard.type(LONG_TEXTS[0].slice(0, 40));

    await expect(page.locator('span[aria-hidden="true"]')).toHaveCSS(
      'visibility',
      'hidden'
    );
  });

  test('Tab opens the list and a click outside closes it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SuggestPlaygroundItem appearance={appearance} props={{}} />);
    /**
     * WebKit can ignore Tab before the first frame, with a plain input too.
     */
    await waitForFrames(page);
    await page.keyboard.press('Tab');
    await expect(getField(page)).toBeFocused();
    await expect(getList(page)).toBeVisible();

    const { x, y } = await getBox(getList(page));

    await page.mouse.click(x - 5, y);
    await expect(getList(page)).toHaveCount(0);
    await expect(getField(page)).not.toBeFocused();
  });

  test('a short query keeps the list closed', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ minQueryLength: 3 }}
      />
    );
    await getField(page).click();
    await page.keyboard.type('no');
    await waitForFrames(page);
    await expect(getList(page)).toHaveCount(0);

    await page.keyboard.type('r');
    await expect(getOption(page, 'Northwind Traders')).toBeVisible();
  });

  test('a query without a match closes the list without Suggest.Empty', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasEmpty: false }}
      />
    );
    await getField(page).click();
    await expect(getList(page)).toBeVisible();

    await page.keyboard.type('zzz');
    await expect(getList(page)).toHaveCount(0);
  });

  test('a query hides the groups without a match', async ({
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
    await page.keyboard.type('phone');

    await expect(getList(page).getByRole('group')).toHaveCount(1);
    await expect(page.getByRole('group', { name: 'Contact' })).toBeVisible();
  });

  /**
   * Scrolls the list to the middle of each group and tells what stands at its
   * top: the title, and the group of the option under the title.
   */
  const scrollThroughGroups = (page: Page, count: number) =>
    getViewport(page).evaluate((viewport, groupsCount) => {
      const titles = [
        ...viewport.querySelectorAll<HTMLElement>(
          '[role="presentation"][title]'
        ),
      ];

      const { left, top } = viewport.getBoundingClientRect();
      const getElementAt = (y: number) =>
        document.elementFromPoint(left + 20, top + y);

      const groupHeight = viewport.scrollHeight / groupsCount;

      return Array.from({ length: groupsCount }, (_, group) => {
        viewport.scrollTop = (group + 0.5) * groupHeight;

        return {
          title: getElementAt(18)
            ?.closest('div[role="presentation"][title]')
            ?.getAttribute('title'),
          group: getElementAt(45)
            ?.closest('li[role="presentation"]')
            ?.querySelector('[title]')
            ?.getAttribute('title'),
          visible: titles
            .filter((title) => {
              const box = title.getBoundingClientRect();

              return title.contains(
                document.elementFromPoint(left + 20, box.top + box.height / 2)
              );
            })
            .map((title) => title.title),
        };
      });
    }, count);

  for (const groupsCount of [1, 2, 6, 12]) {
    test(`only the title of the current group is pinned, groups: ${groupsCount}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ groupsCount }}
        />
      );
      await getField(page).click();
      await expect(getList(page)).toBeVisible();

      for (const { title, group, visible } of await scrollThroughGroups(
        page,
        groupsCount
      )) {
        expect(group).toBeDefined();
        expect(title).toBe(group);
        expect(visible[0]).toBe(group);
      }
    });
  }

  for (const groupsCount of [2, 4, 6]) {
    test(`all titles of a stack stay in view, groups: ${groupsCount}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ groupsCount, stickyTitles: 'stack' }}
        />
      );
      await getField(page).click();
      await expect(getList(page)).toBeVisible();

      for (const { visible } of await scrollThroughGroups(page, groupsCount)) {
        expect(visible).toHaveLength(groupsCount);
      }
    });
  }

  test('a double click on a title selects nothing', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 6 }}
      />
    );
    await getField(page).click();
    await expect(getList(page)).toBeVisible();

    /**
     * The first click scrolls the list by 80 px. The pointer stands 98 px below
     * the top, so the second click falls on the second option of the group.
     */
    await getViewport(page).evaluate((viewport) => {
      viewport.scrollTop = 100;
    });
    await getList(page).locator('[title="Group 2"]').dblclick();
    await expect
      .poll(() => getViewport(page).evaluate(({ scrollTop }) => scrollTop))
      .toBe(180);
    await expect(getField(page)).toBeFocused();
    await expect(getField(page)).toHaveValue('');
    await expect(getList(page)).toBeVisible();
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

  test('a click on a title shows its group and leaves the focus in the field', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasGroups: true, stickyTitles: 'stack' }}
      />
    );
    await getField(page).click();
    await expect(getOption(page, 'Address')).not.toBeInViewport({ ratio: 1 });
    await getList(page).locator('[title="Company"]').click();

    await expect(getOption(page, 'Address')).toBeInViewport({ ratio: 1 });
    await expect(getField(page)).toBeFocused();
  });

  test('a drag of the scrollbar leaves the list open', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SuggestPlaygroundItem appearance={appearance} props={{}} />);
    await getField(page).click();
    await expectThumbReady(page);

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

  for (const [name, props] of [
    ['Suggest.Input with an error below', { isInvalid: true }],
    [
      'Suggest.Input with an error at the right',
      { isInvalid: true, isErrorAtRight: true },
    ],
    ['Suggest.TextArea', { field: 'area' }],
    ['Suggest.TextArea with an error', { field: 'area', isInvalid: true }],
  ] as const) {
    test(`the list stands under the frame of ${name}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem appearance={appearance} props={props} />
      );
      await getField(page).click();

      const frame = await getBox(getFrame(page));
      const list = await getBox(getList(page));

      expect(list.x).toBeCloseTo(frame.x, 0);
      expect(list.width).toBeCloseTo(frame.width, 0);
      expect(list.y - frame.y - frame.height).toBeCloseTo(2, 0);
    });
  }

  for (const field of ['own', 'plain input'] as const) {
    test(`the list stands under the native element of the field: ${field}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SuggestPlaygroundItem appearance={appearance} props={{ field }} />
      );
      await getField(page).click();

      const native = await getBox(getField(page));
      const list = await getBox(getList(page));

      expect(native.width).toBeLessThan(300);
      expect(list.x).toBeCloseTo(native.x, 0);
      expect(list.width).toBeCloseTo(native.width, 0);
      expect(list.y - native.y - native.height).toBeCloseTo(2, 0);

      await page.keyboard.type('nova');
      await getOption(page, 'Nova Logistics').click();
      await expect(getField(page)).toHaveValue('Nova Logistics');
      await expect(getField(page)).toBeFocused();
    });
  }

  test('the field takes the rest of a row with a button', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasButton: true }}
      />
    );

    const frame = await getBox(getFrame(page));
    const button = await getBox(page.getByRole('button', { name: 'Add' }));

    expect(frame.width + button.width).toBeCloseTo(300, 0);
  });

  test('typing in the middle of the text keeps the caret', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem appearance={appearance} props={{ text: 'Nva' }} />
    );
    await getField(page).focus();
    await getField(page).evaluate((input: HTMLInputElement) =>
      input.setSelectionRange(1, 1)
    );
    await page.keyboard.type('o');
    await page.keyboard.type('o');

    await expect(getField(page)).toHaveValue('Noova');
  });

  test('a list that is open at the start does not take the focus', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ isDefaultOpen: true }}
      />
    );
    await expect(getList(page)).toBeVisible();
    await expect(getField(page)).not.toBeFocused();

    const { x, y } = await getBox(getList(page));

    await page.mouse.click(x - 5, y);
    await expect(getList(page)).toHaveCount(0);
  });

  for (const [name, props] of [
    ['a fixed height', {}],
    ['a height of the text', { isAutosized: true }],
    ['a scrollbar', { isAutosized: true, maxHeight: 60 }],
  ] as const) {
    test(`the spinner of Suggest.TextArea moves no text, ${name}`, async ({
      mount,
      page,
      appearance,
    }) => {
      const text = `${LONG_TEXTS.join(' ')} ${LONG_TEXTS.join(' ')}`;
      const caseProps = { ...props, field: 'area', text, width: 220 } as const;
      const component = await mount(
        <SuggestPlaygroundItem appearance={appearance} props={caseProps} />
      );

      const getText = () =>
        getField(page).evaluate((area: HTMLTextAreaElement) => ({
          height: area.offsetHeight,
          scrollHeight: area.scrollHeight,
          end:
            area.getBoundingClientRect().left +
            area.clientWidth -
            parseFloat(getComputedStyle(area).paddingRight),
        }));

      const before = await getText();

      await component.update(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ ...caseProps, state: 'loading' }}
        />
      );

      const spinner = getFrame(page).locator('[class*="spinner"]').first();

      await expect(spinner).toBeVisible();
      expect(await getText()).toEqual(before);
      expect((await getBox(spinner)).x).toBeGreaterThanOrEqual(before.end);
    });
  }

  test('the list follows a textarea that grows', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ field: 'area', isAutosized: true }}
      />
    );
    await getField(page).click();

    const getGap = async () => {
      const frame = await getBox(getFrame(page));
      const list = await getBox(getList(page));

      return Math.round(list.y - frame.y - frame.height);
    };

    const { height } = await getBox(getFrame(page));

    for (let line = 0; line < 4; line += 1) {
      await page.keyboard.press('Shift+Enter');
    }

    await expect
      .poll(async () => (await getBox(getFrame(page))).height)
      .toBeGreaterThan(height);
    await expect.poll(getGap).toBe(2);
  });

  test('Enter in a textarea selects in an open list and breaks lines in a closed one', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ field: 'area' }}
      />
    );
    await getField(page).click();
    await expect(getList(page)).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(getField(page)).toHaveValue('Blue Harbor');

    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    await expect(getField(page)).toHaveValue('Blue Harbor\n\n');
    await expect(getList(page)).toHaveCount(0);
  });

  test('Escape in a textarea closes the list and keeps the text', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ field: 'area', value: 'Contoso' }}
      />
    );
    await getField(page).click();
    await page.keyboard.press('End');
    await page.keyboard.press('Backspace');
    await expect(getList(page)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(getList(page)).toHaveCount(0);
    await expect(getField(page)).toHaveValue('Contos');
  });

  test('a long word in Suggest.LoadingMore stays inside the list', async ({
    mount,
    page,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ width: 200, isLoadingMore: true, hasLongText: true }}
      />
    );
    await getField(page).click();
    await expect(getList(page).getByText(LONG_TEXTS[1])).toHaveCount(2);

    expect(
      await getViewport(page).evaluate(
        (viewport) => viewport.scrollWidth - viewport.clientWidth
      )
    ).toBe(0);
  });

  test('a portion at the end of the list keeps the scroll and the highlight', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ hasPortions: true }}
      />
    );
    await getField(page).click();
    await expect(page.getByRole('option')).toHaveCount(20);
    await page.keyboard.press('ArrowUp');

    const getActive = () =>
      getField(page).evaluate(
        (field) =>
          document.getElementById(
            field.getAttribute('aria-activedescendant') ?? ''
          )?.textContent
      );

    await expect.poll(getActive).toBe('Option 20');

    const { y } = await getBox(getOption(page, 'Option 20'));

    await expect(page.getByRole('option')).toHaveCount(40);
    expect(await getActive()).toBe('Option 20');
    expect((await getBox(getOption(page, 'Option 20'))).y).toBeCloseTo(y, 0);

    /**
     * An extra portion would come after the same pause.
     */
    await page.waitForTimeout(PORTION_DELAY * 3);
    await expect(page.getByRole('option')).toHaveCount(40);
  });

  test('a text in the center of the field is not completed', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SuggestPlaygroundItem
        appearance={appearance}
        props={{ field: 'own centered', isAutocompleteEnabled: true }}
      />
    );
    await getField(page).click();
    await page.keyboard.type('no');

    await expect(page.locator('span[aria-hidden="true"]')).toHaveCSS(
      'visibility',
      'hidden'
    );
  });

  for (const [field, text] of [
    ['input', 'Nor'],
    ['input', ''],
    ['inline', 'Nor'],
    ['inline', ''],
    ['own', 'Nor'],
    ['own', ''],
  ] as const) {
    test(`the completion of ${field} continues the text: "${text}"`, async ({
      mount,
      page,
      appearance,
      browserName,
    }) => {
      await mount(
        <SuggestPlaygroundItem
          appearance={appearance}
          props={{ field, isAutocompleteEnabled: true }}
        />
      );
      await getField(page).click();
      await page.keyboard.type(text);

      const getClip = async () => {
        const { x, y, height } = await getBox(getField(page));

        /**
         * The border of the own field has the color of the text.
         */
        const inset = field === 'own' ? 4 : 2;

        return {
          x: field === 'own' ? x + inset : x,
          y: y + inset,
          width: 190,
          height: height - inset * 2,
        };
      };

      /**
       * Returns the edges of the text on a screenshot of the field.
       */
      const getTextBox = (image: Buffer) =>
        page.evaluate(async (source) => {
          const element = new Image();

          element.src = `data:image/png;base64,${source}`;
          await element.decode();

          const { width, height } = element;
          const canvas = document.createElement('canvas');

          canvas.width = width;
          canvas.height = height;

          const context = canvas.getContext('2d');

          if (!context) {
            throw new Error('The page has no canvas');
          }

          context.drawImage(element, 0, 0);

          const { data } = context.getImageData(0, 0, width, height);
          const rows: number[] = [];
          const columns: number[] = [];

          for (let pixel = 0; pixel < width * height; pixel += 1) {
            if (data[pixel * 4] < 128) {
              rows.push(Math.floor(pixel / width));
              columns.push(pixel % width);
            }
          }

          return {
            top: Math.min(...rows),
            bottom: Math.max(...rows),
            left: Math.min(...columns),
            right: Math.max(...columns),
          };
        }, image.toString('base64'));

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

      const completedBox = await getTextBox(completed);
      const typedBox = await getTextBox(typed);

      /**
       * WebKit places the text of an input and of a line by their own
       * subpixels: one pixel of a screenshot is half a pixel of the page.
       */
      const tolerance = browserName === 'webkit' ? 1 : 0;

      expect(Math.abs(completedBox.top - typedBox.top)).toBeLessThanOrEqual(
        tolerance
      );
      expect(
        Math.abs(completedBox.bottom - typedBox.bottom)
      ).toBeLessThanOrEqual(tolerance);
      expect(completedBox.left).toBe(typedBox.left);

      /**
       * The text of a completion starts at its own subpixel.
       */
      expect(Math.abs(completedBox.right - typedBox.right)).toBeLessThanOrEqual(
        1
      );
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

    await page.evaluate(
      (name) => window.dispatchEvent(new Event(name)),
      ANSWER_EVENT
    );
    await expect(getField(page)).toBeEnabled();
    await expect(getField(page)).toBeFocused();
    await expect(getList(page)).toBeVisible();
    await expect(page.getByTestId(VALUE_TEST_ID)).toHaveText(
      'Northwind Traders'
    );
  });

  /**
   * Firefox can keep the last field as the active element of the page after
   * the focus has gone to the browser.
   */
  const isActive = (field: ReturnType<typeof getField>) =>
    field.evaluate(
      (node) => node === document.activeElement && document.hasFocus()
    );

  for (const hasNext of [true, false]) {
    test(`Tab goes through the row with an error ${hasNext ? 'to the next field' : 'and leaves the last field'}`, async ({
      mount,
      page,
    }) => {
      let isLastActive = false;

      if (!hasNext) {
        const plain = await mount(<PlainFields />);
        const last = page.getByRole('textbox', { name: 'Last' });

        await last.click();
        await page.keyboard.press('Tab');
        await waitForFrames(page);
        isLastActive = await isActive(last);
        test.info().annotations.push({
          type: 'plain last field after Tab',
          description: isLastActive ? 'active' : 'not active',
        });
        await plain.unmount();
      }

      await mount(<SuggestRetry hasNext={hasNext} />);
      await clickField(page);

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
      } else {
        await waitForFrames(page);
        expect(await isActive(getField(page))).toBe(isLastActive);
      }
    });
  }

  for (const name of ['the mouse', 'the keyboard']) {
    test(`a retry with ${name} shows the options`, async ({ mount, page }) => {
      await mount(<SuggestRetry />);
      await clickField(page);

      const button = page.getByRole('button', { name: 'Try again' });

      if (name === 'the mouse') {
        await button.click();
      } else {
        await button.waitFor();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Enter');
      }

      await expect(getOption(page, 'Northwind Traders')).toBeVisible();
      await expect(getField(page)).toBeFocused();
    });
  }
});

test.describe('Suggest Touch', () => {
  test.skip(
    ({ platform, appearance }) =>
      platform === Platform.WEB || appearance !== Appearance.DEFAULT,
    'Taps are checked on the touch devices'
  );

  test('a tap opens the list and selects an option', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SuggestPlaygroundItem appearance={appearance} props={{}} />);
    await getField(page).tap();
    await expect(getList(page)).toBeVisible();

    await getOption(page, 'Acme Inc').tap();
    await expect(getField(page)).toHaveValue('Acme Inc');
    await expect(getField(page)).toBeFocused();
    await expect(getList(page)).toHaveCount(0);
  });
});
