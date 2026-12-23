import React from 'react';
import { expect } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { StepperPlaygroundItem } from './Stepper.e2e-playground';

test.describe('Stepper', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The stepper uses the same layout on all platforms'
  );

  test('four states', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );
    const list = content.getByRole('list');
    const items = list.getByRole('listitem');

    await expect(items).toHaveCount(4);
    await expect(items.nth(1).locator('[aria-current="step"]')).toHaveCount(1);
    await expect(list.getByRole('button')).toHaveCount(3);
    const indicator = items.nth(1).locator('span[aria-hidden]');

    await expect(indicator).toHaveCSS('width', '20px');
    await expect(indicator).toHaveCSS('font-size', '13px');
    await expect(indicator).toHaveCSS('line-height', '15px');

    const separator = items.nth(1).locator('svg').first();

    await expect(separator).toHaveCSS('width', '20px');
    /**
     * A font that loads between the measurements changes the label width.
     */
    await page.evaluate(() => document.fonts.ready);
    const [previous, chevron, number, label] = await Promise.all([
      items.first().boundingBox(),
      separator.boundingBox(),
      indicator.boundingBox(),
      items.nth(1).getByText('Step').boundingBox(),
    ]);

    if (!previous || !chevron || !number || !label) {
      throw new Error(
        'All parts of the current and previous step must be visible'
      );
    }

    expect(chevron.x - previous.x - previous.width).toBeCloseTo(12, 1);
    expect(number.x - chevron.x - chevron.width).toBeCloseTo(12, 1);
    expect(label.x - number.x - number.width).toBeCloseTo(8, 1);
    await expect(items.first().locator('svg')).toHaveCSS('width', '16px');
    await expectScreenshotClippedToContent();
  });

  test('hides a step and the whole list with the hidden attribute', async ({
    mount,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );
    const list = content.locator('ol');
    const lastItem = list.locator('li').last();

    await expect(lastItem).toBeVisible();
    await lastItem.evaluate((element) => element.setAttribute('hidden', ''));
    await expect(lastItem).toBeHidden();
    await expect(list).toBeVisible();
    await list.evaluate((element) => element.setAttribute('hidden', ''));
    await expect(list).toBeHidden();
  });

  test('keeps its typography under global styles', async ({
    mount,
    appearance,
    page,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    await page.addStyleTag({ content: '* { letter-spacing: 2px; }' });
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'formatted' }}
      />
    );
    const currentItem = content.getByRole('listitem').nth(1);

    await expect(currentItem.locator('span[aria-hidden]')).toHaveCSS(
      'letter-spacing',
      /^(normal|0px)$/
    );
    await expect(currentItem.getByText('Step')).toHaveCSS(
      'letter-spacing',
      /^(normal|0px)$/
    );
    await expect(currentItem.getByText('!')).toHaveCSS('letter-spacing', '3px');
    await expect(content.getByRole('button').first()).toHaveCSS(
      'letter-spacing',
      /^(normal|0px)$/
    );
    /**
     * The test page sets PT Sans for every element, so the theme gets another
     * font here.
     */
    await content
      .getByRole('list')
      .evaluate((list) =>
        list.style.setProperty('--crm-ui-kit-stepper-font', 'Courier')
      );
    await expect(currentItem.locator('span[aria-hidden]')).toHaveCSS(
      'font-family',
      /^Courier/
    );
    await expect(content.getByRole('button').first()).toHaveCSS(
      'font-family',
      /^Courier/
    );
  });

  test('keeps its typography in a parent with text styles', async ({
    mount,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );
    const list = content.getByRole('list');
    const items = list.getByRole('listitem');

    await list.evaluate((element) => {
      Object.assign(element.parentElement!.style, {
        fontStyle: 'italic',
        textTransform: 'uppercase',
        wordSpacing: '8px',
      });
    });

    const parts = [
      items.first().getByRole('button'),
      items.last().getByText('Step'),
      items.last().locator('span[aria-hidden]'),
    ];

    for (const part of parts) {
      await expect(part).toHaveCSS('font-style', 'normal');
      await expect(part).toHaveCSS('text-transform', 'none');
      await expect(part).toHaveCSS('word-spacing', '0px');
    }
  });

  test('stays in place when the first step is completed', async ({
    mount,
    appearance,
    page,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );
    const list = content.getByRole('list');
    const steps = list.getByRole('button');

    await list.evaluate((element) => {
      Object.assign(element.parentElement!.style, {
        fontSize: '16px',
        lineHeight: '24px',
      });
    });
    /**
     * A font that loads between the measurements changes the height of the
     * line above the row.
     */
    await page.evaluate(() => document.fonts.ready);
    await steps.first().click();
    await expect(steps.first()).toHaveAttribute('aria-current', 'step');
    const before = await list.boundingBox();

    await steps.nth(1).click();
    await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step');
    const after = await list.boundingBox();

    expect(before).not.toBeNull();
    expect(after?.y).toBe(before?.y);
  });

  test('keyboard focus and return', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );
    const first = content.getByRole('button').first();

    /**
     * `mount` does not wait for the first render, and Tab on an empty page
     * leaves the button without focus.
     */
    await expect(first).toBeVisible();
    /**
     * The click gives the page focus: without it WebKit may skip the first
     * Tab.
     */
    await page.mouse.click(1, 1);
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await expect(first).toHaveCSS('outline-style', 'solid');
    await expectScreenshotClippedToContent();
    await page.keyboard.press('Enter');
    await expect(first).toHaveAttribute('aria-current', 'step');
    await expect(first).toBeFocused();
  });

  test('hover and pointer navigation', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'formatted' }}
      />
    );
    const visited = content.getByRole('button').last();

    await expect(visited).toHaveAccessibleName(/Step.*!/);
    await visited.hover();
    await expect(visited).toHaveCSS('cursor', 'pointer');
    await expect(visited).toHaveCSS('text-decoration-line', 'underline');
    await expectScreenshotClippedToContent();
    await visited.click();
    await expect(
      content.getByRole('listitem').nth(2).locator('[aria-current="step"]')
    ).toHaveCount(1);
  });

  test('returns from the third step to the first', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
      />
    );

    const items = content.getByRole('listitem');

    await content.getByRole('button').last().click();
    await expect(items.nth(2).locator('[aria-current="step"]')).toHaveCount(1);
    await content.getByRole('button').first().click();

    await expect(items.first().locator('[aria-current="step"]')).toHaveCount(1);
    await expect(items.nth(1).getByRole('button')).toHaveCount(1);
    await expect(items.nth(2).getByRole('button')).toHaveCount(1);
    await expectScreenshotClippedToContent();
  });

  test('keeps long words and text with a newline on one line', async ({
    mount,
    appearance,
  }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'heavy' }}
      />
    );
    const labels = [
      content.getByText('Donaudampfschifffahrtsgesellschaft'),
      content.getByText('Line one Line two'),
    ];

    for (const label of labels) {
      const { lines, fits } = await label.evaluate((el) => {
        const range = document.createRange();

        range.selectNodeContents(el);

        return {
          lines: range.getClientRects().length,
          fits: el.scrollWidth <= el.clientWidth + 1,
        };
      });

      expect(lines).toBe(1);
      expect(fits).toBe(true);
    }
  });

  test('static progress', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'static' }}
      />
    );

    await expect(content.getByRole('listitem')).toHaveCount(4);
    await expect(content.getByRole('button')).toHaveCount(0);
    await expectScreenshotClippedToContent();
  });

  test('full row of long labels', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'full' }}
      />
    );

    await expect(content.getByRole('listitem')).toHaveCount(3);
    await expectScreenshotClippedToContent();
  });

  test('long labels in a narrow parent', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'long' }}
      />
    );
    const list = content.getByRole('list');
    const labels = list.getByRole('listitem');

    await expect(labels).toHaveCount(3);
    /**
     * A font that loads between the measurements changes the height of the
     * line above the row.
     */
    await page.evaluate(() => document.fonts.ready);
    const [first, last] = await Promise.all([
      labels.first().boundingBox(),
      labels.last().boundingBox(),
    ]);

    await list
      .getByText('Confirmação dos dados de pagamento')
      .click({ trial: true });
    await list.getByText('Review information').click({ trial: true });
    expect(last?.y).toBe(first?.y);
    expect((await list.boundingBox())?.width).toBeGreaterThan(240);
    await expectScreenshotClippedToContent();
  });
});

test.describe('Stepper touch navigation', () => {
  test.skip(
    ({ platform }) => platform !== Platform.ANDROID,
    'Requires a touchscreen'
  );
  test('selects a visited step', async ({ mount, appearance }) => {
    test.skip(
      appearance !== Appearance.DEFAULT,
      'The appearance changes only colors, which this check does not read'
    );
    const requests: string[] = [];
    const content = await mount(
      <StepperPlaygroundItem
        appearance={appearance}
        props={{ example: 'states' }}
        onNavigate={(id) => {
          requests.push(id);
        }}
      />
    );

    await content.getByRole('button').last().tap();
    await expect(
      content.getByRole('listitem').nth(2).locator('[aria-current="step"]')
    ).toHaveCount(1);
    expect(requests).toEqual(['2']);
  });
});
