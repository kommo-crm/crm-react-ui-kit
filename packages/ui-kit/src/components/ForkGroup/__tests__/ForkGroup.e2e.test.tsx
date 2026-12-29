import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';
import { Platform } from '@ui-kit/lib/platform';
import { Appearance } from '@ui-kit/lib/appearance';

import {
  DescriptionOnlyPlayground,
  ForkGroupPlayground,
  TitleOnlyPlayground,
} from './ForkGroup.e2e-playground';

/**
 * Headless Firefox on Linux reports no pointing device. Emulate a desktop
 * pointer with the fine (2) and hover (4) capabilities for these cases.
 */
test.use({
  launchOptions: { firefoxUserPrefs: { 'ui.primaryPointerCapabilities': 6 } },
});

test.describe('ForkGroup', () => {
  test.skip(({ platform }) => platform !== Platform.WEB, 'Shared card styles');

  for (const state of [
    'Default',
    'Hover',
    'Active',
    'Disabled',
    'Focus',
    'Narrow',
    'Formatted title',
  ] as const) {
    test(
      state,
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ForkGroupPlayground
            appearance={appearance}
            isDisabled={state === 'Disabled'}
            isFormatted={state === 'Formatted title'}
            isNarrow={state === 'Narrow'}
            isPadded={state === 'Focus'}
          />
        );
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(500, 400);
        const button = page.getByRole('button').first();
        const alternative = appearance === Appearance.ALTERNATIVE;
        const normal = alternative ? 'rgb(40, 72, 96)' : 'rgb(227, 227, 227)';
        const highlighted = alternative
          ? 'rgb(38, 75, 121)'
          : 'rgb(76, 139, 247)';

        await expect(button).toHaveCSS('border-top-color', normal);

        if (state === 'Hover' || state === 'Disabled' || state === 'Active') {
          await button.hover();
        }

        if (state === 'Focus') {
          await page.keyboard.press('Tab');
          await expect(button).toBeFocused();
        }

        if (state === 'Active') {
          await page.mouse.down();
        }

        if (state === 'Focus') {
          await expect(button).toHaveCSS('outline-style', 'solid');
          await expect(button).toHaveCSS('outline-width', '2px');
        }

        if (state === 'Disabled') {
          await expect(button).toBeDisabled();
          await expect(button).toHaveCSS('opacity', '0.6');
        }

        if (state === 'Default') {
          await expect(button).toHaveCSS('width', '344px');
          await expect(button).toHaveCSS('height', '96px');
          await expect(button.getByTestId('action-icon')).toHaveCSS(
            'width',
            '40px'
          );
          const title = button.getByText('Dynamic', { exact: true });
          const description = button.getByText('Automatically add', {
            exact: false,
          });

          await expect(button).toHaveCSS('border-top-width', '1px');
          await expect(button).toHaveCSS('border-radius', '4px');
          await expect(button).toHaveCSS(
            'background-color',
            alternative ? 'rgb(21, 48, 67)' : 'rgb(255, 255, 255)'
          );
          await expect(title).toHaveCSS(
            'color',
            alternative ? 'rgb(242, 242, 242)' : 'rgb(54, 59, 68)'
          );
          await expect(title).toHaveCSS('font-weight', '700');
          await expect(description).toHaveCSS('font-weight', '400');
          await expect(title).toHaveCSS('font-size', '15px');
          await expect(description).toHaveCSS('line-height', '20px');
          const cardBounds = await button.boundingBox();
          const iconBounds = await button
            .getByTestId('action-icon')
            .boundingBox();
          const titleBounds = await title.boundingBox();
          const descriptionBounds = await description.boundingBox();

          if (
            !cardBounds ||
            !iconBounds ||
            !titleBounds ||
            !descriptionBounds
          ) {
            throw new Error('Card parts must have measurable bounds');
          }

          expect(iconBounds.x - cardBounds.x).toBe(16);
          expect(iconBounds.y - cardBounds.y).toBe(16);
          expect(titleBounds.x - (iconBounds.x + iconBounds.width)).toBe(16);
          expect(
            descriptionBounds.y - (titleBounds.y + titleBounds.height)
          ).toBe(4);
        }

        if (state === 'Narrow') {
          await expect(page.getByRole('list')).toHaveCSS('row-gap', '20px');
          expect(
            await button.evaluate((el) => el.scrollWidth <= el.clientWidth)
          ).toBe(true);
        }

        await expect(button).toHaveCSS(
          'border-top-color',
          state === 'Active' || state === 'Hover' ? highlighted : normal
        );

        /**
         * The pressed card renders the same picture as the hovered one, so
         * only its border colour is checked.
         */
        if (state !== 'Active') {
          await expectScreenshotClippedToContent();
        }

        if (state === 'Active') {
          await page.mouse.up();
        }

        await page.mouse.move(500, 400);
        await expect(button).toHaveCSS('border-top-color', normal);
      }
    );
  }
});

test.describe('ForkGroup optional content', () => {
  test.use({ deviceScaleFactor: 4 });
  test.skip(({ platform }) => platform !== Platform.WEB, 'Shared layout');
  test('uses only the title height when the description is omitted', async ({
    page,
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(<TitleOnlyPlayground appearance={appearance} />);
    const button = page.getByRole('button');
    const title = button.getByTestId('wrapping-title');
    const box = await title.boundingBox();

    if (!box) {
      throw new Error('The action title must be visible');
    }

    expect(box.height).toBeGreaterThan(40);
    await expect(button).toHaveCSS('height', box.height + 32 + 'px');
    const scroller = page.getByTestId('scroller');

    expect(
      await scroller.evaluate(
        (el) =>
          el.scrollHeight === el.clientHeight &&
          el.scrollWidth === el.clientWidth
      )
    ).toBe(true);
    await expectScreenshotClippedToContent();
  });

  test('uses only the description height when the title is omitted', async ({
    page,
    mount,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    await mount(<DescriptionOnlyPlayground appearance={appearance} />);

    /**
     * One line of 20px and two paddings of 16px.
     */
    await expect(page.getByRole('button')).toHaveCSS('height', '52px');
  });

  test('adds no space under a long description next to the icon', async ({
    page,
    mount,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    await mount(<DescriptionOnlyPlayground appearance={appearance} hasIcon />);

    /**
     * Three lines of 20px and two paddings of 16px.
     */
    await expect(page.getByRole('button')).toHaveCSS('height', '92px');
  });
});

test.describe('ForkGroup touch', () => {
  test.skip(
    ({ platform }) => platform !== Platform.ANDROID,
    'Uses Chromium touch input'
  );

  test('keeps the ordinary border for a touch that starts in a disabled fieldset', async ({
    page,
    mount,
    appearance,
  }) => {
    await mount(
      <fieldset disabled>
        <ForkGroupPlayground appearance={appearance} />
      </fieldset>
    );
    const button = page.getByRole('button');

    await expect(button).toBeDisabled();
    const bounds = await button.boundingBox();

    if (!bounds) {
      throw new Error('The disabled action must be visible');
    }

    const touch = await page.context().newCDPSession(page);

    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: bounds.x + 10, y: bounds.y + 10 }],
    });
    const normal =
      appearance === Appearance.ALTERNATIVE
        ? 'rgb(40, 72, 96)'
        : 'rgb(227, 227, 227)';

    await expect(button).toHaveCSS('border-top-color', normal);
    await page.locator('fieldset').evaluate((fieldset: HTMLFieldSetElement) => {
      fieldset.disabled = false;
    });
    await expect(button).toBeEnabled();
    await expect(button).toHaveCSS('border-top-color', normal);
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  });

  test('highlights only while a finger is on the card', async ({
    page,
    mount,
    appearance,
  }) => {
    await mount(<ForkGroupPlayground appearance={appearance} />);
    const button = page.getByRole('button');
    const touch = await page.context().newCDPSession(page);
    const bounds = await button.boundingBox();

    if (!bounds) {
      throw new Error('The action must be visible before touch input');
    }

    const alternative = appearance === Appearance.ALTERNATIVE;
    const normal = alternative ? 'rgb(40, 72, 96)' : 'rgb(227, 227, 227)';
    const highlighted = alternative ? 'rgb(38, 75, 121)' : 'rgb(76, 139, 247)';

    expect(
      await page.evaluate(() => matchMedia('(hover: hover)').matches)
    ).toBe(false);
    await page.mouse.move(bounds.x + 10, bounds.y + 10);
    await expect(button).toHaveCSS('border-top-color', normal);
    await page.mouse.down();
    await expect(button).toHaveCSS('border-top-color', highlighted);
    await page.mouse.up();
    await expect(button).toHaveCSS('border-top-color', normal);

    const title = await button.getByText('Dynamic').boundingBox();
    const description = await button
      .getByText('Automatically add', { exact: false })
      .boundingBox();

    if (!title || !description) {
      throw new Error('The title and description must be available for touch');
    }

    const first = { x: title.x + 2, y: title.y + 2, id: 1 };
    const second = { x: description.x + 2, y: description.y + 2, id: 2 };

    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [first],
    });
    await expect(button).toHaveCSS('border-top-color', highlighted);
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [first, second],
    });
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [second],
    });
    await expect(button).toHaveCSS('border-top-color', highlighted);
    await touch.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
    await expect(button).toHaveCSS('border-top-color', normal);
  });
});
