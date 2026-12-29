import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { loadFonts, waitForFrames } from '@ui-kit/tests/e2e/page';

import {
  GROUP_LIST_CLASS_NAME,
  GROUP_SELECT_CLASS_NAME,
  OWN_THEME_FONT,
  type SelectGroupTestProps,
} from './SelectGroup.e2e-constants';
import { SelectGroupPlaygroundItem } from './SelectGroup.e2e-playground';

const ROW_HEIGHT = 36;

/**
 * Start of the messages of Firefox about the font files of the test page.
 * They can come late, when a test already collects the errors of the console.
 */
const FONT_MESSAGE_START = '[JavaScript Error: "downloadable font:';

test.beforeEach(({ page }) => loadFonts(page));

const getBox = (page: Page) => page.locator(`.${GROUP_LIST_CLASS_NAME}`);

const getButton = (page: Page) =>
  page.locator(`.${GROUP_SELECT_CLASS_NAME} button`).first();

const getTitles = (page: Page) =>
  getBox(page).locator('li > [role="presentation"][title]');

const getViewport = (page: Page) =>
  getBox(page).locator('[data-radix-scroll-area-viewport]');

const scrollTo = async (page: Page, scrollTop: number) => {
  await getViewport(page).evaluate((viewport, top) => {
    viewport.scrollTop = top;
  }, scrollTop);
  await waitForFrames(page);
};

/**
 * Returns the titles inside the scroll area with their tops in it, and the top
 * of each group in the scrolled content.
 */
const readTitles = (page: Page) =>
  getViewport(page).evaluate((viewport) => {
    const area = viewport.getBoundingClientRect();
    const titles = [
      ...viewport.querySelectorAll('li > [role="presentation"][title]'),
    ];

    const visible = titles
      .map((title) => ({
        name: title.textContent,
        top:
          Math.round((title.getBoundingClientRect().top - area.top) * 10) / 10,
      }))
      .filter(({ top }) => top > -36 && top < area.height);

    return {
      visible,
      height: area.height,
      scrollTop: viewport.scrollTop,
      maxScrollTop: viewport.scrollHeight - viewport.clientHeight,
      groupTops: titles.map(
        (title) =>
          (title.nextElementSibling?.getBoundingClientRect().top ?? 0) -
          area.top +
          viewport.scrollTop -
          title.getBoundingClientRect().height
      ),
    };
  });

const readTitleTops = (page: Page) =>
  getTitles(page).evaluateAll((titles) =>
    titles.map((title) => title.getBoundingClientRect().top)
  );

/**
 * Waits until the list has scrolled and returns the position of the highlighted
 * option, -1 – no highlight, and whether it shows in full: neither a pinned
 * title nor the edge of the list covers it. All in one request to the page:
 * a walk through a long list repeats it after every key.
 */
const readHighlight = (page: Page) =>
  getViewport(page).evaluate(async (viewport) => {
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });

    const options = [...viewport.querySelectorAll('li[title]')];
    const index = options.findIndex((option) =>
      option.className.includes('hovered')
    );
    const option = options[index];

    if (!option) {
      return { index, state: 'no highlight' };
    }

    const { left, top, bottom } = option.getBoundingClientRect();
    const isFree = [top + 1, bottom - 1].every((y) =>
      option.contains(document.elementFromPoint(left + 30, y))
    );

    return {
      index,
      state: isFree ? 'visible' : `covered: ${option.textContent}`,
    };
  });

interface SnapshotCase {
  /**
   * Props of the playground.
   */
  props: SelectGroupTestProps;
  /**
   * Scroll position in rows of 36 px.
   */
  scrolledRows?: number;
}

const STACK_CASES: Record<string, SnapshotCase> = {
  'opened': { props: { groupsCount: 2, optionsCount: 3 } },
  'selected': { props: { groupsCount: 2, optionsCount: 3, value: 'Date' } },
  'found': { props: { query: 'name' } },
  'start of six groups': { props: {} },
  'middle of six groups': { props: {}, scrolledRows: 5.5 },
  'end of six groups': { props: {}, scrolledRows: 100 },
  'no search field': { props: { hasSearch: false } },
  'one group': { props: { groupsCount: 1, hasSearch: false } },
  'option before the groups': {
    props: { hasOptionBefore: true, groupsCount: 2 },
  },
  'long titles': { props: { titles: 'long' } },
  'narrow': { props: { titles: 'long', width: 150 } },
  'titles with an icon and a badge': { props: { titles: 'badge' } },
  'groups without a title': {
    props: { titles: 'untitled', groupsCount: 4 },
    scrolledRows: 3.5,
  },
};

const SINGLE: SelectGroupTestProps = { stickyTitles: 'single' };

const SNAPSHOT_CASES: Record<string, SnapshotCase> = {
  ...STACK_CASES,
  'single title at the start': { props: SINGLE },
  'single title in the middle': { props: SINGLE, scrolledRows: 6.5 },
  'next title pushes the single one': { props: SINGLE, scrolledRows: 4.5 },
  'single title at the end': { props: SINGLE, scrolledRows: 100 },
};

test.describe('Select Group', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The titles have no platform-specific styles'
  );

  for (const [name, { props, scrolledRows }] of Object.entries(
    SNAPSHOT_CASES
  )) {
    test(
      name,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectGroupPlaygroundItem appearance={appearance} props={props} />
        );
        await waitForFrames(page);

        if (scrolledRows !== undefined) {
          await scrollTo(page, scrolledRows * ROW_HEIGHT);
        }

        await expectScreenshotClippedToContent();
      }
    );
  }
});

test.describe('Select Group Behaviour', () => {
  test.skip(
    ({ platform, appearance }) =>
      platform !== Platform.WEB || appearance !== Appearance.DEFAULT,
    'Keys, clicks and scrolling do not depend on the colors'
  );

  for (const [groupsCount, optionsCount] of [[1, 12], [2], [6], [12]]) {
    test(`pins only the title of the current group of ${groupsCount}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ ...SINGLE, groupsCount, optionsCount }}
        />
      );
      await waitForFrames(page);

      const names = await getTitles(page).allTextContents();
      const { groupTops, maxScrollTop } = await readTitles(page);

      expect(names).toHaveLength(groupsCount);
      expect(maxScrollTop).toBeGreaterThan(ROW_HEIGHT);

      for (let row = 0; row * ROW_HEIGHT <= maxScrollTop; row += 1) {
        const scrollTop = row * ROW_HEIGHT;

        await scrollTo(page, scrollTop);

        const { visible, height } = await readTitles(page);
        const current = groupTops.filter((top) => top <= scrollTop).length - 1;
        const next = groupTops
          .map((top, index) => ({ name: names[index], top: top - scrollTop }))
          .filter(({ top }, index) => index > current && top < height);

        /**
         * The next titles stand where their groups start, not at the bottom.
         */
        expect(visible).toEqual([
          {
            name: names[current],
            top: Math.min(0, (next[0]?.top ?? height) - ROW_HEIGHT),
          },
          ...next,
        ]);
      }
    });
  }

  for (const groupsCount of [2, 4, 6]) {
    test(`pins all titles in the stack of ${groupsCount} groups`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ groupsCount }}
        />
      );
      await waitForFrames(page);

      const names = await getTitles(page).allTextContents();
      const { groupTops, maxScrollTop } = await readTitles(page);

      expect(names).toHaveLength(groupsCount);

      for (let row = 0; row * ROW_HEIGHT <= maxScrollTop; row += 1) {
        await scrollTo(page, row * ROW_HEIGHT);

        const { visible, height, scrollTop } = await readTitles(page);

        expect(visible.map(({ name }) => name)).toEqual(names);
        visible.forEach(({ top }, index) => {
          const bottomPlace = height - (groupsCount - index) * ROW_HEIGHT;

          expect(top).toBeCloseTo(
            Math.max(
              index * ROW_HEIGHT,
              Math.min(bottomPlace, groupTops[index] - scrollTop)
            ),
            0
          );
        });
      }
    });
  }

  test('a stack higher than the list keeps the way to the end and takes the keys and the clicks', async ({
    mount,
    page,
    appearance,
  }) => {
    const errors: string[] = [];

    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (
        message.type() === 'error' &&
        !message.text().startsWith(FONT_MESSAGE_START)
      ) {
        errors.push(message.text());
      }
    });
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 12 }}
      />
    );
    await waitForFrames(page);

    const { groupTops, maxScrollTop, height } = await readTitles(page);
    const total = await getBox(page).locator('li[title]').count();

    expect(maxScrollTop).toBeCloseTo(
      (total + groupTops.length) * ROW_HEIGHT - height,
      0
    );

    const visited = new Set<number>();

    for (let step = 0; step < total; step += 1) {
      await page.keyboard.press('ArrowDown');
      visited.add((await readHighlight(page)).index);
    }

    expect(visited.size).toBe(total);

    await getBox(page).locator('[title="Conversations"]').click();
    await waitForFrames(page);
    expect((await readTitles(page)).scrollTop).toBeCloseTo(
      groupTops[1] - ROW_HEIGHT,
      0
    );
    expect(errors).toEqual([]);
  });

  for (const stickyTitles of ['single', 'stack'] as const) {
    test(`moves the pinned titles no faster than the list: ${stickyTitles}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ stickyTitles }}
        />
      );
      await waitForFrames(page);

      const step = 6;
      const { maxScrollTop } = await readTitles(page);
      let previous = await readTitleTops(page);
      let maxStep = 0;

      for (let top = step; top < maxScrollTop; top += step) {
        await scrollTo(page, top);

        const tops = await readTitleTops(page);

        for (const [index, titleTop] of tops.entries()) {
          maxStep = Math.max(maxStep, Math.abs(titleTop - previous[index]));
        }

        previous = tops;
      }

      expect(maxStep).toBeGreaterThan(0);
      expect(maxStep).toBeLessThanOrEqual(step + 1);
    });
  }

  for (const props of [
    { ...SINGLE, groupsCount: 1, optionsCount: 12 },
    { ...SINGLE, groupsCount: 3 },
    { ...SINGLE, groupsCount: 6 },
    { ...SINGLE, groupsCount: 6, hasSearch: false },
    { ...SINGLE, groupsCount: 12, hasOptionBefore: true },
    { ...SINGLE, groupsCount: 12, hasSearch: false },
    { groupsCount: 3 },
    { groupsCount: 6 },
    { groupsCount: 6, hasSearch: false },
    { ...SINGLE, groupsCount: 6, titles: 'untitled' },
    { groupsCount: 6, titles: 'untitled' },
  ] as SelectGroupTestProps[]) {
    test(`the arrows show every option in full: ${JSON.stringify(props)}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem appearance={appearance} props={props} />
      );
      await waitForFrames(page);

      const total = await getBox(page).locator('li[title]').count();
      const covered: string[] = [];
      const visited = new Set<number>();

      for (const key of ['ArrowDown', 'ArrowUp']) {
        for (let step = 0; step <= total; step += 1) {
          await page.keyboard.press(key);

          const { index, state } = await readHighlight(page);

          if (state !== 'visible') {
            covered.push(`${key} ${step}: ${state}`);
          }

          visited.add(index);
        }
      }

      expect(total).toBeGreaterThan(props.groupsCount ?? 0);
      expect(visited.size).toBe(total);
      expect(covered).toEqual([]);
    });
  }

  for (const stickyTitles of ['single', 'stack'] as const) {
    test(`each key of a query shows the first found option under the title of its group: ${stickyTitles}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ stickyTitles, groupsCount: 12, hasOptionBefore: true }}
        />
      );
      await waitForFrames(page);

      /**
       * Only the options of the groups from the seventh on have a dot.
       */
      for (const [key, count] of [
        ['.', 18],
        ['3', 6],
      ] as const) {
        await scrollTo(page, 10000);
        await page.keyboard.press(key);
        await waitForFrames(page);

        const { visible } = await readTitles(page);

        await expect(getBox(page).locator('li[title]')).toHaveCount(count);
        await expect(getTitles(page)).toHaveCount(6);
        expect(visible[0]).toEqual({ name: 'Group 7', top: 0 });
        expect(await readHighlight(page)).toEqual({
          index: 0,
          state: 'visible',
        });
      }

      for (const index of [1, 2, 3, 4, 5, 0]) {
        await page.keyboard.press('ArrowDown');
        expect(await readHighlight(page)).toEqual({ index, state: 'visible' });
      }
    });
  }

  test('a click on a title puts it at its place with the first option under it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ ...SINGLE, value: 'Date' }}
      />
    );
    await waitForFrames(page);

    const input = page.getByRole('combobox', { name: 'Search' });
    const { groupTops } = await readTitles(page);

    for (const [group, name] of [
      'Leads',
      'Conversations',
      'Contact',
    ].entries()) {
      /**
       * The next title comes to the place of the clicked one: a click at
       * the same point would be the second one of a double click.
       */
      await getBox(page)
        .locator(`[title="${name}"]`)
        .click({ position: { x: 40 * (group + 1), y: ROW_HEIGHT / 2 } });
      await waitForFrames(page);

      const { visible, scrollTop } = await readTitles(page);

      expect(scrollTop).toBeCloseTo(groupTops[group], 0);
      expect(visible[0]).toEqual({ name, top: 0 });
      await expect(input).toBeFocused();
    }

    await expect(getBox(page).locator('[aria-selected="true"]')).toHaveText(
      'Date'
    );
  });

  for (const stickyTitles of ['single', 'stack'] as const) {
    test(`a click on the title of the last short group shows the title at its place with an option under it: ${stickyTitles}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ stickyTitles }}
        />
      );
      await waitForFrames(page);

      /**
       * A single title of the last group is out of the list until it scrolls;
       * here it stands at the bottom, two rows before the end of the list.
       */
      await scrollTo(page, 18 * ROW_HEIGHT);
      await getBox(page).locator('[title="Customers"]').click();
      await waitForFrames(page);

      const { visible, scrollTop, maxScrollTop, groupTops } =
        await readTitles(page);
      const pinnedAbove = stickyTitles === 'stack' ? 5 : 0;

      expect(scrollTop).toBeCloseTo(
        Math.min(maxScrollTop, groupTops[5] - pinnedAbove * ROW_HEIGHT),
        0
      );
      expect(visible.at(-1)?.name).toBe('Customers');
      /**
       * Six pinned titles leave the room for one option.
       */
      await expect(
        getBox(page).getByText(
          stickyTitles === 'stack' ? 'Next purchase' : 'Loyalty level'
        )
      ).toBeInViewport({ ratio: 1 });
    });
  }

  test('a click on a title puts it at its place in the stack', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem appearance={appearance} props={{}} />
    );
    await waitForFrames(page);

    const { groupTops } = await readTitles(page);

    for (const [index, name] of ['Conversations', 'Contact'].entries()) {
      const group = index + 1;

      await getBox(page).locator(`[title="${name}"]`).click();
      await waitForFrames(page);

      const { visible, scrollTop } = await readTitles(page);

      expect(scrollTop).toBeCloseTo(groupTops[group] - group * ROW_HEIGHT, 0);
      expect(visible[group]).toEqual({ name, top: group * ROW_HEIGHT });
    }
  });

  for (const stickyTitles of ['single', 'stack'] as const) {
    test(`a click on a title after groups without a title puts it at its place: ${stickyTitles}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{ stickyTitles, titles: 'untitled' }}
        />
      );
      await waitForFrames(page);
      await expect(getTitles(page)).toHaveText([
        'Conversations',
        'Company',
        'Customers',
      ]);

      const { groupTops } = await readTitles(page);
      const pinnedAbove = stickyTitles === 'stack' ? 1 : 0;

      /**
       * A single title of a far group is out of the list until it scrolls.
       */
      await scrollTo(page, 8 * ROW_HEIGHT);
      await getBox(page).locator('[title="Company"]').click();
      await waitForFrames(page);

      const { visible, scrollTop } = await readTitles(page);

      expect(scrollTop).toBeCloseTo(groupTops[1] - pinnedAbove * ROW_HEIGHT, 0);
      expect(visible[pinnedAbove]).toEqual({
        name: 'Company',
        top: pinnedAbove * ROW_HEIGHT,
      });
    });
  }

  test('a long title keeps its icon and badge in view and scrolls the list on a click on the badge', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ ...SINGLE, titles: 'badge' }}
      />
    );
    await waitForFrames(page);

    const title = getTitles(page).nth(1);
    const badge = title.getByText('New');
    const { groupTops } = await readTitles(page);
    const titleBox = await title.boundingBox();
    const badgeBox = await badge.boundingBox();

    expect(titleBox?.height).toBeCloseTo(ROW_HEIGHT, 1);
    expect((badgeBox?.x ?? NaN) + (badgeBox?.width ?? NaN)).toBeLessThanOrEqual(
      (titleBox?.x ?? NaN) + (titleBox?.width ?? NaN)
    );

    await badge.click();
    await waitForFrames(page);
    expect((await readTitles(page)).scrollTop).toBeCloseTo(groupTops[1], 0);
  });

  test('a double click on a title does not select the option that comes under the pointer', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 3 }}
      />
    );
    await waitForFrames(page);

    const title = await getBox(page)
      .locator('[title="Conversations"]')
      .boundingBox();
    const x = (title?.x ?? 0) + 60;
    const y = (title?.y ?? 0) + ROW_HEIGHT / 2;

    await page.mouse.dblclick(x, y);
    await waitForFrames(page);

    const { visible, scrollTop } = await readTitles(page);

    expect(scrollTop).toBeGreaterThan(0);
    expect(visible).toContainEqual({ name: 'Conversations', top: ROW_HEIGHT });
    await expect(getButton(page)).toHaveText('Field');
    await expect(page.getByRole('combobox', { name: 'Search' })).toBeFocused();

    /**
     * The same point selects the option when it is not a double click.
     */
    await page.waitForTimeout(600);
    await page.mouse.click(x, y);
    await expect(getBox(page)).toHaveCount(0);
    await expect(getButton(page)).not.toHaveText('Field');
  });

  test('pins the titles of the stack in a list that opens in a hidden container', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.addStyleTag({
      content: `body:not([data-shown]) .${GROUP_SELECT_CLASS_NAME} { display: none; }`,
    });
    await mount(
      <SelectGroupPlaygroundItem appearance={appearance} props={{}} />
    );
    await waitForFrames(page);
    await page.evaluate(() => {
      document.body.dataset.shown = '';
    });
    await waitForFrames(page);

    const names = await getTitles(page).allTextContents();
    const { visible } = await readTitles(page);

    expect(names).toHaveLength(6);
    expect(visible.map(({ name }) => name)).toEqual(names);
  });

  test('keeps the title of the current group at the top when the options grow', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem appearance={appearance} props={SINGLE} />
    );
    await getViewport(page).evaluate((viewport: HTMLElement) => {
      viewport.style.setProperty('overflow-anchor', 'none');
    });
    await scrollTo(page, 8 * ROW_HEIGHT);
    expect((await readTitles(page)).visible[0].name).toBe('Conversations');
    await getBox(page)
      .locator('[role="option"]')
      .evaluateAll((options: HTMLElement[]) => {
        for (const option of options.slice(0, 4)) {
          option.style.height = '76px';
        }
      });
    await waitForFrames(page);

    expect((await readTitles(page)).visible[0]).toEqual({
      name: 'Leads',
      top: 0,
    });
  });

  test('opens at the selected option of a far group', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ ...SINGLE, value: 'Price', isClosed: true }}
      />
    );
    await expect(getButton(page)).toHaveText('Price');
    await getButton(page).click();

    expect((await readHighlight(page)).state).toBe('visible');
    await expect(getBox(page).locator('[aria-selected="true"]')).toHaveText(
      'Price'
    );
    await expect(getBox(page).locator('[class*="hovered"]')).toHaveText(
      'Price'
    );
  });

  test('pins the title in a list that opens above the button', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 400 });
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ ...SINGLE, isClosed: true }}
      />
    );
    await getButton(page).evaluate((button, className) => {
      const root = button.closest(`.${className}`)?.parentElement;

      if (root) {
        root.style.paddingTop = '310px';
      }
    }, GROUP_SELECT_CLASS_NAME);
    await getButton(page).click();
    await waitForFrames(page);

    const button = await getButton(page).boundingBox();
    const box = await getBox(page).boundingBox();

    expect(box?.y).toBeLessThan(button?.y ?? 0);

    const field = await page
      .getByRole('combobox', { name: 'Search' })
      .locator('..')
      .boundingBox();
    const viewport = await getViewport(page).boundingBox();

    /**
     * The border of the panel is 1 px.
     */
    expect(field?.y).toBe((box?.y ?? NaN) + 1);
    expect(viewport?.y).toBe((field?.y ?? NaN) + (field?.height ?? NaN));
    await scrollTo(page, 5.5 * ROW_HEIGHT);

    const { visible } = await readTitles(page);

    expect(visible[0]).toEqual({ name: 'Conversations', top: 0 });
  });

  test('a narrow list with long titles does not scroll sideways', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ titles: 'long', width: 150 }}
      />
    );
    await waitForFrames(page);

    const text = getTitles(page).first().locator('span');

    expect(
      await getViewport(page).evaluate(
        (viewport) => viewport.scrollWidth - viewport.clientWidth
      )
    ).toBe(0);
    expect(
      await text.evaluate((node) => node.scrollWidth > node.clientWidth)
    ).toBe(true);
    await expect(text).toHaveCSS('text-overflow', 'ellipsis');
    expect((await getTitles(page).first().boundingBox())?.height).toBeCloseTo(
      ROW_HEIGHT,
      1
    );
  });

  for (const [name, props, height] of [
    ['nothing found', { query: 'Dogecoin' }, 75],
    ['loading', { query: 'name', state: 'loading' }, 300],
    ['error', { query: 'name', state: 'error' }, 75],
  ] as [string, SelectGroupTestProps, number][]) {
    test(`shows no titles in the state: ${name}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem appearance={appearance} props={props} />
      );
      await expect
        .poll(async () => (await getBox(page).boundingBox())?.height)
        .toBe(height);
      await expect(getTitles(page)).toHaveCount(0);
    });
  }

  for (const stickyTitles of ['single', 'stack'] as const) {
    test(`shows the highlighted option again when the query is erased during the pause: ${stickyTitles}`, async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(
        <SelectGroupPlaygroundItem
          appearance={appearance}
          props={{
            stickyTitles,
            groupsCount: 4,
            isServer: true,
            value: 'Reply time',
          }}
        />
      );
      await waitForFrames(page);

      /**
       * The first pass keeps the value highlighted, the second one an option
       * of the next group.
       */
      for (const { arrows, index } of [
        { arrows: 0, index: 6 },
        { arrows: 3, index: 9 },
      ]) {
        for (let count = 0; count < arrows; count += 1) {
          await page.keyboard.press('ArrowDown');
        }

        const highlight = { index, state: 'visible' };

        await expect.poll(() => readHighlight(page)).toEqual(highlight);

        await page.keyboard.press('p');
        await expect(getBox(page)).toHaveAttribute('aria-busy', 'true');
        await expect(getTitles(page)).toHaveCount(0);
        await expect(getBox(page).getByRole('option')).toHaveCount(0);

        await page.keyboard.press('Backspace');
        await expect(getBox(page)).not.toHaveAttribute('aria-busy', 'true');
        await expect.poll(() => readHighlight(page)).toEqual(highlight);
      }
    });
  }

  test('a screen reader gets the groups with their names', async ({
    mount,
    page,
    appearance,
    browserName,
  }) => {
    test.skip(browserName !== 'chromium', 'Needs the DevTools protocol');

    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 2, optionsCount: 1 }}
      />
    );
    await waitForFrames(page);

    const session = await page.context().newCDPSession(page);
    const { nodes } = await session.send('Accessibility.getFullAXTree');
    const names = new Map(
      nodes.map((node) => [
        node.nodeId,
        `${node.role?.value}: ${node.name?.value}`,
      ])
    );

    const options = nodes
      .filter(({ role }) => role?.value === 'option')
      .map(({ parentId, name }) => [names.get(parentId ?? ''), name?.value]);

    expect(options).toEqual([
      ['group: Leads', 'Date'],
      ['group: Conversations', 'Channel'],
    ]);
  });
});

test.describe('Select Group Touch', () => {
  test.skip(
    ({ platform, appearance }) =>
      platform === Platform.WEB || appearance !== Appearance.DEFAULT,
    'Taps are checked on the touch devices'
  );

  test('a tap on a title scrolls the list to its group', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem appearance={appearance} props={SINGLE} />
    );
    await waitForFrames(page);
    await getBox(page).locator('[title="Conversations"]').tap();
    await waitForFrames(page);

    const { visible, groupTops, scrollTop } = await readTitles(page);

    expect(scrollTop).toBeCloseTo(groupTops[1], 0);
    expect(visible[0]).toEqual({ name: 'Conversations', top: 0 });
  });

  test('a double tap on a title does not select the option that comes under the finger', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 3 }}
      />
    );
    await waitForFrames(page);

    const title = await getBox(page)
      .locator('[title="Conversations"]')
      .boundingBox();
    const x = (title?.x ?? 0) + 60;
    const y = (title?.y ?? 0) + ROW_HEIGHT / 2;

    await page.touchscreen.tap(x, y);
    await page.touchscreen.tap(x, y);
    await waitForFrames(page);

    expect((await readTitles(page)).scrollTop).toBeGreaterThan(0);
    await expect(getButton(page)).toHaveText('Field');

    /**
     * A tap at the same point selects the option when it is not a double one.
     */
    await page.waitForTimeout(600);
    await page.touchscreen.tap(x, y);
    await expect(getButton(page)).not.toHaveText('Field');
  });
});

/**
 * Colors of a title from the design.
 */
const TITLE_COLORS: Record<Appearance, { text: string; background: string }> = {
  [Appearance.DEFAULT]: {
    text: 'rgb(54, 59, 68)',
    background: 'rgb(228, 228, 228)',
  },
  [Appearance.ALTERNATIVE]: {
    text: 'rgb(242, 242, 242)',
    background: 'rgb(16, 37, 53)',
  },
};

test.describe('Select Group Design', () => {
  test.skip(
    ({ platform, browserName }) =>
      platform !== Platform.WEB || browserName !== 'chromium',
    'Sizes of the theme do not depend on the engine'
  );

  test('a title is 36 px high, bold 15/20, with the text above the text of the options', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ groupsCount: 2, optionsCount: 3 }}
      />
    );
    await waitForFrames(page);

    const colors = TITLE_COLORS[appearance];
    const title = getTitles(page).first();
    const option = getBox(page).getByRole('option').first();
    const input = page.getByRole('combobox', { name: 'Search' });

    const field = await input.locator('..').boundingBox();
    const titleRect = await title.boundingBox();
    const textRect = await title.locator('span').boundingBox();
    const optionRect = await option.boundingBox();
    const optionTextRect = await option.getByText('Date').boundingBox();

    if (!field || !titleRect || !textRect || !optionRect || !optionTextRect) {
      throw new Error('The group is not rendered');
    }

    expect(titleRect.height).toBe(ROW_HEIGHT);
    expect(titleRect.y).toBe(field.y + field.height);
    expect(titleRect.x).toBe(optionRect.x);
    expect(titleRect.width).toBe(optionRect.width);
    expect(optionRect.y).toBe(titleRect.y + ROW_HEIGHT);
    expect(textRect.x).toBe(optionTextRect.x);
    expect(textRect.y - titleRect.y).toBe(8);
    expect(textRect.height).toBe(20);
    await expect(title).toHaveCSS('font-size', '15px');
    await expect(title).toHaveCSS('line-height', '20px');
    await expect(title).toHaveCSS('font-weight', '700');
    await expect(title).toHaveCSS('cursor', 'pointer');
    await expect(title).toHaveCSS('color', colors.text);
    await expect(title).toHaveCSS('background-color', colors.background);
  });

  test('a page rule for `span` does not change the title', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.addStyleTag({
      content: 'span { font: 400 19px/29px serif; color: red; }',
    });
    await mount(
      <SelectGroupPlaygroundItem appearance={appearance} props={{}} />
    );

    const text = getTitles(page).first().locator('span');

    await expect(text).toHaveCSS('font-size', '15px');
    await expect(text).toHaveCSS('line-height', '20px');
    await expect(text).toHaveCSS('font-weight', '700');
    await expect(text).toHaveCSS('color', TITLE_COLORS[appearance].text);
  });

  test('the corners of the list cut the first title when there is no search field', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{ hasSearch: false }}
      />
    );
    await waitForFrames(page);
    await expect(getViewport(page)).toHaveCSS('border-radius', '3px');
  });

  test('the theme sets the font and the height, which the pinned titles follow', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <SelectGroupPlaygroundItem
        appearance={appearance}
        props={{
          theme: 'own',
          hasSearch: false,
          groupsCount: 4,
        }}
      />
    );
    await waitForFrames(page);

    const title = getTitles(page).first();

    await expect(title).toHaveCSS('font-family', OWN_THEME_FONT);
    expect((await title.boundingBox())?.height).toBe(48);

    const { groupTops } = await readTitles(page);

    await scrollTo(page, groupTops[1] - 48);

    const { visible, height } = await readTitles(page);

    expect(visible).toEqual([
      { name: 'Leads', top: 0 },
      { name: 'Conversations', top: 48 },
      { name: 'Contact', top: height - 2 * 48 },
      { name: 'Company', top: height - 48 },
    ]);
  });
});
