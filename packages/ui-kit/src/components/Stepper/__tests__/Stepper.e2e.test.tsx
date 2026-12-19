import React from 'react';
import { expect } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { StepperExample } from './Stepper.e2e-playground';

test.describe('Stepper', () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'The stepper uses the same layout on all platforms'
  );

  test('four states', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="states" />
    );
    const list = content.getByRole('list');
    const items = list.getByRole('listitem');

    await expect(items).toHaveCount(4);
    await expect(items.nth(1)).toHaveAttribute('aria-current', 'step');
    await expect(list.getByRole('button')).toHaveCount(2);
    const indicator = items.nth(1).locator('span[aria-hidden]');

    await expect(indicator).toHaveCSS('width', '20px');
    await expect(indicator).toHaveCSS('font-size', '13px');
    await expect(indicator).toHaveCSS('line-height', '15px');
    await expect(indicator).toHaveCSS('margin-inline-end', '8px');
    const separator = items.nth(1).locator('svg').first();

    await expect(separator).toHaveCSS('width', '20px');
    await expect(separator).toHaveCSS('margin-inline-start', '12px');
    await expect(items.first().locator('svg')).toHaveCSS('width', '16px');
    await expectScreenshotClippedToContent();
  });

  test('keeps label and number spacing under global typography', async ({
    mount,
    appearance,
    page,
  }) => {
    await page.addStyleTag({ content: '* { letter-spacing: 2px; }' });
    const content = await mount(
      <StepperExample appearance={appearance} example="formatted" />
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
  });

  test('keyboard focus and return', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="states" />
    );
    const first = content.getByRole('button').first();

    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();
    await expect(first).toHaveCSS('outline-style', 'solid');
    await expectScreenshotClippedToContent();
    await page.keyboard.press('Enter');
    await expect(content.getByRole('listitem').first()).toHaveAttribute(
      'aria-current',
      'step'
    );
  });

  test('hover and pointer navigation', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="states" />
    );
    const visited = content.getByRole('button').last();

    await visited.hover();
    await expect(visited).toHaveCSS('cursor', 'pointer');
    await expect(visited).toHaveCSS('text-decoration-line', 'underline');
    await expectScreenshotClippedToContent();
    await visited.click();
    await expect(content.getByRole('listitem').nth(2)).toHaveAttribute(
      'aria-current',
      'step'
    );
  });

  test('static progress', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="static" />
    );

    await expect(content.getByRole('button')).toHaveCount(0);
    await expectScreenshotClippedToContent();
  });

  test('full row of long labels', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="full" />
    );
    const lastLabel = content.getByText('Review information');
    const label = await lastLabel.boundingBox();
    const frame = await content.boundingBox();

    if (!label || !frame) {
      throw new Error('The frame and last label must be visible');
    }

    expect(label.x + label.width).toBeLessThanOrEqual(frame.x + frame.width);
    await expectScreenshotClippedToContent();
  });

  test('long labels in a narrow parent', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    const content = await mount(
      <StepperExample appearance={appearance} example="long" />
    );
    const list = content.getByRole('list');
    const labels = list.getByRole('listitem');
    const first = await labels.first().boundingBox();
    const last = await labels.last().boundingBox();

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
    const requests: string[] = [];
    const content = await mount(
      <StepperExample
        appearance={appearance}
        example="states"
        onNavigate={(id) => {
          requests.push(id);
        }}
      />
    );

    await content.getByRole('button').last().tap();
    await expect(content.getByRole('listitem').nth(2)).toHaveAttribute(
      'aria-current',
      'step'
    );
    expect(requests).toEqual(['2']);
  });
});
