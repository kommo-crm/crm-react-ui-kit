import React from 'react';
import { expect } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';
import { Platform } from '@ui-kit/lib/platform';

import { DatePickerPlayground } from './DatePicker.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'Desktop calendar reference images.'
);

test.describe('DatePicker', () => {
  for (const isRange of [false, true]) {
    test(
      isRange ? 'selected range' : 'selected day',
      async ({
        mount,
        page,
        appearance,
        getSnapshotFileName,
        toMatchSnapshot,
      }) => {
        await page.clock.setFixedTime(new Date('2026-10-05T12:00:00Z'));
        await mount(
          <DatePickerPlayground isRange={isRange} appearance={appearance} />
        );
        const input = page.getByRole('textbox');
        const dialog = page.getByRole('dialog');

        await expect(dialog).toHaveCount(0);
        await input.click();
        const field = input.locator('..');
        const gap = () =>
          page.evaluate(() => {
            const anchor = document
              .querySelector('input')!
              .parentElement!.getBoundingClientRect();
            const calendar = document
              .querySelector('[role="group"]')!
              .getBoundingClientRect();

            return [calendar.left - anchor.left, calendar.top - anchor.bottom];
          });

        await expect.poll(gap).toEqual([0, 2]);
        await expect(page.getByRole('row')).toHaveCount(6);
        await expect(page.getByRole('gridcell').first()).toHaveCSS(
          'width',
          '31px'
        );
        await expect(page.getByRole('gridcell').first()).toHaveCSS(
          'height',
          '29px'
        );
        await page.mouse.move(0, 0);
        await page.evaluate(() => document.fonts.ready);
        const box = (await field.boundingBox())!;
        const panel = (await dialog.boundingBox())!;

        expect(
          await page.screenshot({
            clip: { ...box, height: panel.y + panel.height - box.y },
          })
        ).toMatchSnapshot(getSnapshotFileName(), toMatchSnapshot);
        const day = page.getByRole('button', { name: 'October 12, 2026' });

        await day.click();

        if (isRange) {
          await expect(dialog).toBeVisible();
          await page.getByRole('button', { name: 'October 15, 2026' }).click();
        }

        await expect(dialog).toHaveCount(0);
        await expect(input).toHaveValue(
          isRange ? '12.10.2026 - 15.10.2026' : '12.10.2026'
        );
        await expect(input).toBeFocused();
        await input.press('Alt+ArrowDown');
        await expect(day).toBeFocused();

        if (isRange) {
          await day.click();
        }

        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        await expect(input).toBeFocused();
        await input.click();
        await page.mouse.click(1, 1);
        await expect(dialog).toHaveCount(0);
      }
    );
  }
});
