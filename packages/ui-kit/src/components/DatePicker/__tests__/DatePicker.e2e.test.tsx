import React from 'react';
import { expect, type Locator } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';
import { Platform } from '@ui-kit/lib/platform';

import {
  DatePickerPlayground,
  ScrollablePicker,
} from './DatePicker.e2e-playground';

const measureGap = async (anchor: Locator, dialog: Locator, above = false) => {
  const field = await anchor.boundingBox();
  const panel = await dialog.boundingBox();

  if (!field || !panel) {
    return null;
  }

  return [
    panel.x - field.x,
    above ? field.y - panel.y - panel.height : panel.y - field.y - field.height,
  ];
};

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
        const field = page.getByRole('button', { name: 'Date', exact: true });
        const dialog = page.getByRole('dialog');

        await expect(dialog).toHaveCount(0);
        await field.click();
        await expect.poll(() => measureGap(field, dialog)).toEqual([0, 2]);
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
        const day = page.getByRole('button', { name: '2026-10-12' });

        await day.click();

        if (isRange) {
          await expect(dialog).toBeVisible();
          await page.getByRole('button', { name: '2026-10-15' }).click();
        }

        await expect(dialog).toHaveCount(0);
        await expect(field).toContainText(
          isRange ? '12.10.2026 - 15.10.2026' : '12.10.2026'
        );
        await expect(field).toBeFocused();
        await field.press('Space');
        await expect(day).toBeFocused();

        if (isRange) {
          await day.click();
        }

        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        await expect(field).toBeFocused();
        await field.click();
        await page.mouse.click(1, 1);
        await expect(dialog).toHaveCount(0);
      }
    );
  }

  test('mask, inclusive range limits and the month caption', async ({
    mount,
    page,
    appearance,
  }) => {
    const picker = await mount(
      <DatePickerPlayground
        isRange
        appearance={appearance}
        withBounds
        mask="MM/DD/YYYY"
      />
    );
    const trigger = page.getByRole('button', { name: 'Date', exact: true });

    await expect(trigger).toContainText('10/06/2026 - 10/10/2026');
    await trigger.focus();
    await page.keyboard.type('letters123');
    await expect(trigger).toContainText('10/06/2026 - 10/10/2026');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await picker.update(
      <DatePickerPlayground
        isRange
        appearance={appearance}
        withBounds
        mask="YYYY/MM/DD"
      />
    );
    await expect(trigger).toContainText('2026/10/06 - 2026/10/10');
    await trigger.press('Enter');
    await expect(
      page.getByRole('grid', { name: 'October 2026' })
    ).toBeVisible();
    await expect(page.getByText('October', { exact: true })).toBeVisible();
    const day = (date: number) =>
      page.getByRole('button', {
        name: `2026-10-${String(date).padStart(2, '0')}`,
      });

    await expect(day(4)).toBeDisabled();
    await expect(day(21)).toBeDisabled();
    await day(10).click();
    await expect(day(5)).toBeEnabled();
    await expect(day(16)).toBeEnabled();
    await expect(day(17)).toBeDisabled();
    await day(16).click();
    await expect(trigger).toContainText('2026/10/10 - 2026/10/16');
    await expect(trigger).toBeFocused();
  });

  test('custom trigger, month headings and week start', async ({
    mount,
    page,
    appearance,
  }) => {
    const monthNames = Array.from({ length: 10 }, (_, i) =>
      i === 9 ? 'Octubre' : ''
    );
    const props = { appearance, withCustomTrigger: true, isRange: false };
    const picker = await mount(
      <DatePickerPlayground {...props} weekStart={0} />
    );
    const trigger = page.getByRole('button', { name: 'Reschedule' });

    await trigger.press('Enter');
    await expect(
      page.getByRole('button', { name: '2026-10-06' })
    ).toBeFocused();
    await page.keyboard.press('Home');
    await expect(
      page.getByRole('button', { name: '2026-10-04' })
    ).toBeFocused();
    await picker.update(
      <DatePickerPlayground {...props} monthNames={monthNames} weekStart={0} />
    );
    await expect(
      page.getByRole('grid', { name: 'Octubre 2026' })
    ).toBeVisible();
    await page.keyboard.press('End');
    await expect(
      page.getByRole('button', { name: '2026-10-10', exact: true })
    ).toBeFocused();
    await picker.update(
      <DatePickerPlayground {...props} monthNames={monthNames} weekStart={1} />
    );
    await expect(
      page.getByRole('grid').getByRole('button').first()
    ).toHaveAttribute('data-day', '2026-09-28');
    await expect(
      page.getByRole('button', { name: '2026-10-10', exact: true })
    ).toBeFocused();
    await page.keyboard.press('Home');
    await expect(
      page.getByRole('button', { name: '2026-10-05', exact: true })
    ).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(trigger).toBeFocused();
  });

  test('places the popup below, above or below with scrolling', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<ScrollablePicker appearance={appearance} />);
    const trigger = page.getByRole('button', { name: 'Choose day' });
    const dialog = page.getByRole('dialog');
    const scrollport = page.getByTestId('scrollport');
    const readScroll = () =>
      scrollport.evaluate((element) => element.scrollTop);

    for (const offset of [360, 20, 165]) {
      await scrollport.evaluate((element, top) => {
        element.scrollTop = top;
      }, offset);
      await trigger.click();
      await expect
        .poll(() => measureGap(trigger, dialog, offset === 20))
        .toEqual([0, 2]);

      if (offset === 165) {
        await expect.poll(readScroll).toBeGreaterThan(offset);
      } else {
        await expect.poll(readScroll).toBe(offset);
      }

      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
  });
});
