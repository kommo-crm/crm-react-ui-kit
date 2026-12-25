import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Locator, type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import { Platform } from '@ui-kit/lib/platform';

import {
  SelectFieldPlayground,
  SelectGeometryPlayground,
  type SelectGeometryProps,
  SelectPlacementPlayground,
  SelectScrollablePlayground,
  SelectPlaygroundItem,
  SelectPlaygroundItemWithJsxOptions,
  type SelectTestProps,
} from './Select.e2e-playground';

export const combinations = multiCartesian<SelectTestProps>([
  {
    isDisabled: [true, false],
  },
  {
    isInvalid: [true, false],
  },
  {
    isDefaultOpen: [false],
  },
  {
    isDefaultOpen: [true],
    useHeightWrapper: [true],
  },
  {
    isDefaultOpen: [true],
    useHeightWrapper: [true],
    defaultValue: [{ value: 'option1', option: 'Option 1' }],
  },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('Select', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('Select with JSX options', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SelectPlaygroundItemWithJsxOptions
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

const expectOpenedUp = async (page: Page) => {
  const trigger = await page.getByRole('button').boundingBox();
  const menu = await page.locator('.select-popup').boundingBox();

  if (!trigger || !menu) {
    throw new Error('Select button or list is missing');
  }

  expect(menu.y).toBeLessThan(trigger.y);
  expect(menu.y + menu.height).toBeCloseTo(trigger.y + trigger.height, 0);
};

const getEdge = (locator: Locator, side: 'top' | 'bottom') =>
  locator.evaluate((node, edge) => node.getBoundingClientRect()[edge], side);

/**
 * The playground prints its props above the Select in PT Sans. Once the font
 * loads, the line changes height and moves the Select by a few pixels.
 */
const waitForFonts = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
  });

/**
 * A list that was hidden is placed in the frame that shows it.
 */
const waitForPlacement = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      )
  );

/**
 * Radix scrolls by the track only after it has measured the list, a few frames
 * after the kit draws the track. The thumb becomes visible for Radix last.
 */
const expectScrollbarReady = (track: Locator) =>
  expect(track.locator('> *')).toHaveAttribute('data-state', 'visible');

const upwardCases: {
  title: string;
  geometry: SelectGeometryProps;
  edge: 'top' | 'bottom';
}[] = [
  {
    title: 'next to the button when content below it moves the list down',
    geometry: { listTop: '100%', contentBelow: 74 },
    edge: 'top',
  },
  {
    title: 'next to the button when content above it moves the list down',
    geometry: { listTop: '100%', contentAbove: 24 },
    edge: 'top',
  },
  {
    title: 'from the button when content above it moves the list down',
    geometry: { listTop: '24px', contentAbove: 24 },
    edge: 'bottom',
  },
  {
    title: 'from the button of a Select with a border',
    geometry: {
      contentBelow: 74,
      rootStyles: 'border-bottom: 10px solid;',
    },
    edge: 'bottom',
  },
  {
    title: 'from the button of a scaled Select',
    geometry: {
      contentBelow: 74,
      parentStyles: 'transform: scale(0.75); transform-origin: top;',
    },
    edge: 'bottom',
  },
];

test.describe('Select placement', () => {
  for (const isClipped of [false, true]) {
    test(`keeps its opening side while scrolling the ${isClipped ? 'scroll container' : 'window'}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: isClipped ? 550 : 232 });
      await mount(
        <SelectPlacementPlayground
          appearance={appearance}
          isClipped={isClipped}
        />
      );
      await waitForFonts(page);

      const button = page.getByRole('button');
      const list = page.getByRole('list');
      const bounds = page.getByTestId('bounds');
      const initial = await button.boundingBox();

      if (!initial) {
        throw new Error('Select button is missing');
      }

      /**
       * Record the first frame with the list, before a late flip could hide
       * a jump.
       */
      const firstFrame = page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            const read = () => {
              const node = document.querySelector<HTMLElement>('.select-popup');

              if (node) {
                resolve(node.getBoundingClientRect().bottom);
              } else {
                requestAnimationFrame(read);
              }
            };

            requestAnimationFrame(read);
          })
      );

      await button.click();
      expect(await firstFrame).toBeCloseTo(initial.y + initial.height, 0);
      await expect(list).toBeFocused();
      await expect(page.locator('[data-orientation="vertical"]')).toBeHidden();
      expect(await button.boundingBox()).toEqual(initial);
      expect(await page.evaluate(() => window.scrollY)).toBe(0);
      expect(await bounds.evaluate((node) => node.scrollTop)).toBe(0);

      const popup = page.locator('.select-popup');

      const expectAlignedEdge = async (edge: 'top' | 'bottom') => {
        const trigger = await button.evaluate(
          (node, side) => node.getBoundingClientRect()[side],
          edge
        );
        const menu = await popup.evaluate(
          (node, side) => node.getBoundingClientRect()[side],
          edge
        );

        expect(menu).toBeCloseTo(trigger, 0);
      };

      const scrollTo = async (position: number) => {
        await bounds.evaluate(
          async (node, args) => {
            (args.isClipped ? node : window).scrollTo(0, args.position);
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve())
              )
            );
          },
          { isClipped, position }
        );
      };

      await scrollTo(145);
      await expectAlignedEdge('bottom');
      expect((await button.boundingBox())?.y).toBeCloseTo(initial.y - 145, 0);

      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await button.click();
      await expect(list).toBeFocused();
      await expectAlignedEdge('top');

      await scrollTo(0);
      await expectAlignedEdge('top');
      expect(await button.boundingBox()).toEqual(initial);
      await page.keyboard.press('Escape');
      await expect(list).toBeHidden();
      await button.click();
      await expect(list).toBeFocused();
      await expectAlignedEdge('bottom');
      await list.getByText('Option 2').click();
      await expect(button).toHaveText('Option 2');
    });

    test(`opens down and scrolls to the list that fits neither side of the ${isClipped ? 'scroll container' : 'window'}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: isClipped ? 550 : 320 });
      await mount(
        <SelectPlacementPlayground
          appearance={appearance}
          isClipped={isClipped}
          isScrollable
        />
      );
      await waitForFonts(page);
      const button = page.getByRole('button');
      const list = page.getByRole('list');
      const popup = page.locator('.select-popup');

      await button.click();
      await expect(list).toBeFocused();

      const trigger = await button.boundingBox();
      const menu = await popup.boundingBox();

      expect(menu?.y).toBeCloseTo(trigger?.y ?? NaN, 0);
      await expect(popup).toBeInViewport({ ratio: 1 });
      await list.getByText('Option 1', { exact: true }).click();
      await expect(button).toHaveText('Option 1');
    });
  }

  test('opens up from the button of a Select that is taller than it', async ({
    page,
    mount,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 232 });
    await mount(
      <SelectPlacementPlayground
        appearance={appearance}
        props={{ useHeightWrapper: true }}
      />
    );
    await waitForFonts(page);
    await page.getByRole('button').click();
    await expect(page.getByRole('list')).toBeFocused();
    await expectOpenedUp(page);
  });

  for (const { title, geometry, edge } of upwardCases) {
    test(`opens up ${title}`, async ({ page, mount, appearance }) => {
      await page.setViewportSize({ width: 420, height: 270 });
      await mount(
        <SelectGeometryPlayground appearance={appearance} {...geometry} />
      );
      await waitForFonts(page);
      const button = page.getByRole('button');

      await button.click();
      await expect(page.getByRole('list')).toBeFocused();
      expect(
        await getEdge(page.locator('.select-popup'), 'bottom')
      ).toBeCloseTo(await getEdge(button, edge), 0);
    });
  }

  test('opens down in a container without the button', async ({
    page,
    mount,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 270 });
    await mount(
      <SelectGeometryPlayground appearance={appearance} container="sibling" />
    );
    await waitForFonts(page);
    await page.getByRole('button').click();
    await expect(page.getByRole('list')).toBeFocused();
    expect(await getEdge(page.locator('.select-popup'), 'top')).toBeCloseTo(
      await getEdge(page.getByTestId('sibling'), 'top'),
      0
    );
  });

  test('opens the search panel down in a container without the button', async ({
    page,
    mount,
    appearance,
    platform,
  }) => {
    await page.setViewportSize({ width: 420, height: 270 });
    await mount(
      <SelectGeometryPlayground
        appearance={appearance}
        container="sibling"
        isSearchable
      />
    );
    await waitForFonts(page);
    await page.getByRole('button').click();
    const field = page.getByRole('combobox', { name: 'Search' });

    /**
     * On a touch screen the options take the focus instead of the field: the
     * on-screen keyboard would cover the list.
     */
    await (platform === Platform.WEB
      ? expect(field).toBeFocused()
      : expect(page.getByRole('listbox')).toBeFocused());
    /**
     * The search panel is 1 px higher than its anchor, as in the design.
     */
    expect(await getEdge(page.locator('.select-popup'), 'top')).toBeCloseTo(
      (await getEdge(page.getByTestId('sibling'), 'top')) - 1,
      0
    );
  });

  for (const { title, geometry, scrollTop } of [
    {
      title: 'the body',
      geometry: { container: 'body' as const, listTop: '244px' },
      scrollTop: 0,
    },
    {
      title: 'a scrolled parent',
      geometry: {
        container: 'parent' as const,
        listTop: '336px',
        spaceAbove: 20,
        contentAbove: 300,
        contentBelow: 300,
        parentStyles: 'position: relative; height: 200px; overflow: auto;',
      },
      scrollTop: 150,
    },
  ]) {
    test(`opens up next to the button of a Select inside the container of the list, ${title}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height: 270 });
      await mount(
        <SelectGeometryPlayground appearance={appearance} {...geometry} />
      );
      await waitForFonts(page);

      const button = page.getByRole('button');
      const popup = page.locator('.select-popup');
      const parent = page.getByTestId('parent');

      await parent.evaluate((node, top) => {
        node.scrollTop = top;
      }, scrollTop);
      await button.click();
      await expect(page.getByRole('list')).toBeFocused();
      expect(await getEdge(popup, 'bottom')).toBeCloseTo(
        await getEdge(button, 'top'),
        0
      );
      expect(await parent.evaluate((node) => node.scrollTop)).toBe(scrollTop);
    });
  }

  for (const { title, geometry, height } of [
    {
      title: 'above the Select but not above its button',
      geometry: { spaceAbove: 30, contentBelow: 74 },
      height: 130,
    },
    {
      title: 'only over the border of the Select',
      geometry: {
        spaceAbove: 56,
        rootStyles: 'border-bottom: 10px solid;',
      },
      height: 150,
    },
  ]) {
    test(`opens down when the list fits ${title}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height });
      await mount(
        <SelectGeometryPlayground appearance={appearance} {...geometry} />
      );
      await waitForFonts(page);
      const button = page.getByRole('button');
      const popup = page.locator('.select-popup');

      await button.click();
      await expect(page.getByRole('list')).toBeFocused();
      expect(await getEdge(popup, 'top')).toBeCloseTo(
        await getEdge(button, 'top'),
        0
      );
      await expect(popup).toBeInViewport({ ratio: 1 });
    });
  }

  for (const { title, geometry, height, scrollY, edge } of [
    {
      title: 'opened up by the styles of a consumer',
      geometry: { listTop: 'auto', listStyles: 'bottom: 0;' },
      height: 234,
      scrollY: 0,
      edge: 'bottom' as const,
    },
    {
      title: 'opened up from a button cut by the bottom of the window',
      geometry: {},
      height: 234,
      scrollY: 0,
      edge: 'bottom' as const,
    },
    {
      title: 'opened down from a button cut by the top of the window',
      geometry: {},
      height: 300,
      scrollY: 218,
      edge: 'top' as const,
    },
  ]) {
    test(`shows the whole list ${title}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await page.setViewportSize({ width: 420, height });
      await mount(
        <SelectGeometryPlayground appearance={appearance} {...geometry} />
      );
      await waitForFonts(page);
      await page.evaluate((top) => window.scrollTo(0, top), scrollY);

      const button = page.getByRole('button');
      const popup = page.locator('.select-popup');

      await expect(button).not.toBeInViewport({ ratio: 1 });
      /**
       * `click` scrolls the whole button into view first.
       */
      await button.dispatchEvent('click');
      await expect(page.getByRole('list')).toBeFocused();
      expect(await getEdge(popup, edge)).toBeCloseTo(
        await getEdge(button, edge),
        0
      );
      await expect(popup).toBeInViewport({ ratio: 1 });
    });
  }

  test('chooses the side when a hidden container shows an open list', async ({
    page,
    mount,
    appearance,
  }) => {
    await page.setViewportSize({ width: 420, height: 232 });
    await mount(
      <SelectPlacementPlayground
        appearance={appearance}
        isHidden
        props={{ isDefaultOpen: true }}
      />
    );
    await page.getByTestId('bounds').evaluate((node) => {
      node.style.display = 'block';
    });
    await expect(page.getByRole('list')).toBeFocused();
    await waitForFonts(page);
    await expectOpenedUp(page);
  });

  for (const isFieldAlwaysShown of [false, true]) {
    test(`leaves the focus in a field of the button that ${isFieldAlwaysShown ? 'had it before the opening' : 'appears on opening'}`, async ({
      page,
      mount,
      appearance,
    }) => {
      await mount(
        <SelectFieldPlayground
          appearance={appearance}
          isFieldAlwaysShown={isFieldAlwaysShown}
        />
      );

      const field = page.getByTestId('field');

      if (isFieldAlwaysShown) {
        await field.focus();
        await page.keyboard.press('ArrowDown');
      } else {
        await page.getByRole('button').click();
      }

      await expect(page.getByRole('list')).toBeVisible();
      await page.keyboard.type('a');
      await expect(field).toHaveValue('a');
      await expect(field).toBeFocused();
    });
  }

  test('leaves the focus in a field of the button when typing shows the open list', async ({
    page,
    mount,
    appearance,
  }) => {
    await mount(
      <SelectFieldPlayground
        appearance={appearance}
        isFieldAlwaysShown
        isListShownOnInput
      />
    );

    const field = page.getByTestId('field');
    const popup = page.locator('.select-popup');

    await field.focus();
    await page.keyboard.press('ArrowDown');
    await expect(popup).toBeAttached();
    await expect(popup).toBeHidden();
    await page.keyboard.type('a');
    await expect(popup).toBeVisible();
    await waitForPlacement(page);
    await page.keyboard.type('b');
    await expect(field).toHaveValue('ab');
    await expect(field).toBeFocused();
  });
});

test('scrolls the options on a tap on the track', async ({
  page,
  mount,
  appearance,
  hasTouch,
}) => {
  test.skip(!hasTouch, 'Needs a touch screen');

  await mount(
    <SelectScrollablePlayground appearance={appearance} props={{}} />
  );
  await waitForFonts(page);
  const button = page.getByRole('button');

  await button.tap();

  const viewport = page.locator('[data-radix-scroll-area-viewport]');
  const track = page.locator('[data-orientation="vertical"]');
  const list = page.getByRole('list');

  await expectScrollbarReady(track);
  await track.tap({ position: { x: 4, y: 155 } });
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await expect(list).toBeFocused();
  await expect(button).toHaveText('Select option');

  /**
   * A tap on an option next to the track still selects the option.
   */
  const area = await viewport.boundingBox();
  const bar = await track.boundingBox();

  if (!area || !bar) {
    throw new Error('Scroll area is missing');
  }

  await page.touchscreen.tap(bar.x - 6, area.y + area.height / 2);
  await expect(list).toBeHidden();
  await expect(button).toHaveText(/^Option \d+$/);
});

test('scrolls long options with the kit scrollbar and the keyboard', async ({
  page,
  mount,
  appearance,
}) => {
  await mount(
    <SelectScrollablePlayground appearance={appearance} props={{}} />
  );
  await waitForFonts(page);
  const button = page.getByRole('button');

  await button.click();

  const viewport = page.locator('[data-radix-scroll-area-viewport]');
  const track = page.locator('[data-orientation="vertical"]');
  const list = page.getByRole('list');

  await expect(list).toBeFocused();
  await expectScrollbarReady(track);
  await expect(track).toHaveCSS('border-radius', '0px');
  await track.click({ position: { x: 3, y: 155 } });
  await expect
    .poll(() => viewport.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);

  /**
   * ArrowUp from the initial highlight wraps to the last option.
   */
  await page.keyboard.press('ArrowUp');
  const last = list.getByText('Option 30');

  await expect(last).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect(button).toHaveText('Option 30');
  await expect(list).toBeHidden();
});

test.describe('Select Measurements', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The sizes of the list do not depend on the platform'
  );

  test('a long list is 300 px high with the border, a row is 36 px', async ({
    page,
    mount,
    appearance,
  }) => {
    await mount(
      <SelectScrollablePlayground
        appearance={appearance}
        props={{ isDefaultOpen: true }}
      />
    );
    await waitForFonts(page);

    const getHeight = (element: Element) =>
      element.getBoundingClientRect().height;

    await expect(page.getByRole('list')).toBeFocused();
    expect(await page.locator('.select-popup').evaluate(getHeight)).toBe(300);
    expect(
      await page.getByRole('listitem').first().evaluate(getHeight)
    ).toBeCloseTo(36, 1);
  });
});
