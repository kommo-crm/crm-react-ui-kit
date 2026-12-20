import React from 'react';
import { expect } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';
import { Platform } from '@ui-kit/lib/platform';

import { DatePickerPlayground } from './DatePicker.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The inline calendar uses the same layout across platforms.'
);

test.describe('DatePicker', () => {
  for (const isRange of [false, true]) {
    test(
      isRange ? 'selected range' : 'selected day',
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await page.clock.setFixedTime(new Date('2026-10-05T12:00:00Z'));
        await mount(
          <DatePickerPlayground isRange={isRange} appearance={appearance} />
        );
        await expect(page.getByRole('row')).toHaveCount(6);
        await expect(page.getByRole('gridcell').first()).toHaveCSS(
          'width',
          '31px'
        );
        await expect(page.getByRole('gridcell').first()).toHaveCSS(
          'height',
          '29px'
        );
        await expectScreenshotClippedToContent();
      }
    );
  }
});
