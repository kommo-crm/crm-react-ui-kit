import React from 'react';
import { expect, type Locator } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';
import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { englishLabels } from '../__stories__/DatePicker.labels';

import {
  ContentPicker,
  CrampedPicker,
  DatePickerPlayground,
  InlinePicker,
  FormPicker,
  LayeredPicker,
  SavingPicker,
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

/**
 * Colors of the mockup variables in the light and the dark mode.
 */
const COLORS = {
  [Appearance.DEFAULT]: {
    surface: 'rgb(255, 255, 255)',
    border: 'rgb(227, 227, 227)',
    text: 'rgb(54, 59, 68)',
    muted: 'rgb(146, 152, 155)',
    hover: 'rgb(242, 242, 242)',
    range: 'rgb(242, 242, 242)',
    selected: 'rgb(232, 232, 232)',
    today: 'rgb(76, 139, 247)',
  },
  [Appearance.ALTERNATIVE]: {
    surface: 'rgb(21, 48, 67)',
    border: 'rgb(40, 72, 96)',
    text: 'rgb(242, 242, 242)',
    muted: 'rgb(127, 139, 164)',
    hover: 'rgb(54, 59, 68)',
    range: 'rgb(54, 59, 68)',
    selected: 'rgb(82, 81, 82)',
    today: 'rgb(80, 142, 244)',
  },
};

const ICON_COLOR = 'rgb(144, 144, 144)';
const TRANSPARENT = 'rgba(0, 0, 0, 0)';

/**
 * Border width plus padding of the calendar window.
 */
const INSET = 11;

const expectStyles = async (
  target: Locator,
  styles: Record<string, string>
) => {
  for (const [name, value] of Object.entries(styles)) {
    await expect(target).toHaveCSS(name, value);
  }
};

/**
 * Returns the position of `target` inside `origin` and its size.
 */
const offsetIn = async (target: Locator, origin: Locator) => {
  const [box, base] = await Promise.all([
    target.boundingBox(),
    origin.boundingBox(),
  ]);

  return [box!.x - base!.x, box!.y - base!.y, box!.width, box!.height].map(
    (value) => Math.round(value * 10) / 10
  );
};

const corners = (radius: [string, string, string, string]) => ({
  'border-top-left-radius': radius[0],
  'border-top-right-radius': radius[1],
  'border-bottom-right-radius': radius[2],
  'border-bottom-left-radius': radius[3],
});

/**
 * Checks the background, the text color and the weight of a day.
 */
const expectDay = (
  day: Locator,
  background: string,
  color: string,
  weight: '400' | '700'
) =>
  expectStyles(day, {
    'background-color': background,
    color,
    'font-weight': weight,
  });

/**
 * Checks the field surface that stays the same when the calendar opens.
 */
const expectFieldSurface = (field: Locator, appearance: Appearance) =>
  expectStyles(field, {
    'border-top-width': '1px',
    'border-top-style': 'solid',
    'border-top-color': COLORS[appearance].border,
    ...corners(['4px', '4px', '4px', '4px']),
    'background-color': COLORS[appearance].surface,
    'box-shadow': 'none',
    'opacity': '1',
  });

/**
 * Checks the field, the calendar window, the caption, the weekdays and the
 * day grid against the mockup numbers.
 */
const expectMockupLayout = async (
  field: Locator,
  dialog: Locator,
  appearance: Appearance
) => {
  const colors = COLORS[appearance];
  const icon = field.locator('svg');
  const value = field.locator('span').last();
  const calendar = dialog.getByRole('group');
  const previous = dialog.getByRole('button', { name: 'Previous month' });
  const next = dialog.getByRole('button', { name: 'Next month' });
  const caption = previous.locator('..');
  const title = caption.locator('span');
  const weekdays = dialog.getByText('Mo', { exact: true }).locator('..');
  const weekday = weekdays.locator('span').first();
  const grid = dialog.getByRole('grid');
  const day = dialog.getByRole('button', { name: '2026-10-01' });

  expect(await offsetIn(field, field)).toEqual([0, 0, 239, 35]);
  await expectFieldSurface(field, appearance);
  await expectStyles(field, {
    'padding-top': '7px',
    'padding-right': '9px',
    'padding-bottom': '7px',
    'padding-left': '9px',
    'gap': '8px',
  });
  expect(await offsetIn(icon, field)).toEqual([10, 12.5, 11, 11]);
  await expect(icon).toHaveCSS('color', ICON_COLOR);
  expect(await offsetIn(value, field)).toEqual([29, 8, 200, 20]);
  await expectStyles(value, {
    'font-size': '15px',
    'line-height': '20px',
    'font-weight': '400',
    'letter-spacing': 'normal',
    'color': colors.text,
    'text-align': 'start',
    'white-space': 'nowrap',
    'text-overflow': 'ellipsis',
  });

  expect(await offsetIn(calendar, field)).toEqual([0, 37, 239, 237]);
  await expectStyles(calendar, {
    'padding-top': '10px',
    'padding-right': '10px',
    'padding-bottom': '10px',
    'padding-left': '10px',
    'gap': '4px',
    'border-top-width': '1px',
    'border-top-style': 'solid',
    'border-top-color': colors.border,
    'background-color': colors.surface,
    'box-shadow': 'none',
    ...corners(['3px', '3px', '3px', '3px']),
  });

  expect(await offsetIn(caption, calendar)).toEqual([INSET, INSET, 217, 18]);
  await expect(caption).toHaveCSS('column-gap', '8px');
  expect(await offsetIn(previous, caption)).toEqual([0, 0, 20, 20]);
  expect(await offsetIn(next, caption)).toEqual([197, 0, 20, 20]);

  for (const arrow of [previous, next]) {
    const chevron = arrow.locator('svg');

    await expectStyles(arrow, {
      'background-color': TRANSPARENT,
      'border-top-style': 'none',
      ...corners(['0px', '0px', '0px', '0px']),
      'color': colors.text,
    });
    expect(await offsetIn(chevron, arrow)).toEqual([8, 5.5, 4, 9]);
    await expect(chevron).toHaveCSS('stroke-width', '1px');
    await expectStyles(chevron.locator('path'), {
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
    });
  }

  expect(await offsetIn(title, caption)).toEqual([28, 0, 161, 20]);
  await expect(title).toHaveText('October 2026');
  await expectStyles(title, {
    'font-size': '15px',
    'line-height': '20px',
    'font-weight': '400',
    'color': colors.text,
    'text-align': 'center',
  });

  expect(await offsetIn(weekdays, calendar)).toEqual([
    INSET,
    INSET + 22,
    217,
    15,
  ]);
  await expect(weekdays).toHaveCSS('padding-bottom', '1px');
  await expect(weekdays.locator('span')).toHaveText([
    'Mo',
    'Tu',
    'We',
    'Th',
    'Fr',
    'Sa',
    'Su',
  ]);
  expect(await offsetIn(weekday, weekdays)).toEqual([0, 0, 31, 14]);
  await expectStyles(weekday, {
    'padding-top': '4px',
    'padding-right': '3px',
    'padding-bottom': '0px',
    'padding-left': '3px',
    'font-size': '8px',
    'line-height': '10px',
    'font-weight': '400',
    'color': colors.text,
    'text-align': 'center',
  });

  expect(await offsetIn(grid, calendar)).toEqual([INSET, INSET + 41, 217, 174]);

  for (const row of await grid.getByRole('row').all()) {
    expect((await row.boundingBox())!.height).toBe(29);
  }

  expect(await offsetIn(day, day)).toEqual([0, 0, 31, 29]);
  await expectStyles(day, {
    'padding-top': '2px',
    'padding-right': '3px',
    'padding-bottom': '2px',
    'padding-left': '3px',
    ...corners(['20px', '20px', '20px', '20px']),
    'font-size': '13px',
    'line-height': '16px',
    'letter-spacing': 'normal',
    'text-align': 'center',
    'border-top-style': 'none',
    'box-shadow': 'none',
  });
  await expectDay(day, TRANSPARENT, colors.text, '400');

  for (const outside of ['2026-09-28', '2026-11-01']) {
    await expectDay(
      dialog.getByRole('button', { name: outside }),
      TRANSPARENT,
      colors.muted,
      '400'
    );
  }

  await expectDay(
    dialog.getByRole('button', { name: '2026-10-05' }),
    TRANSPARENT,
    colors.today,
    '700'
  );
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
        await expectFieldSurface(field, appearance);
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
        const colors = COLORS[appearance];
        const dayButton = (date: string) =>
          page.getByRole('button', { name: date, exact: true });
        const dayCell = (date: string) =>
          page.getByRole('gridcell').filter({ has: dayButton(date) });

        await expect(field).toContainText(
          isRange ? '06.10.2026 - 10.10.2026' : '06.10.2026'
        );
        await expectMockupLayout(field, dialog, appearance);

        if (isRange) {
          await expectStyles(dayCell('2026-10-06'), {
            'background-color': colors.range,
            ...corners(['14.5px', '0px', '0px', '14.5px']),
          });
          await expectDay(
            dayButton('2026-10-06'),
            colors.selected,
            colors.text,
            '700'
          );
          await expectStyles(dayCell('2026-10-08'), {
            'background-color': colors.range,
            ...corners(['0px', '0px', '0px', '0px']),
          });
          await expectDay(
            dayButton('2026-10-08'),
            TRANSPARENT,
            colors.text,
            '400'
          );
          await expectStyles(dayCell('2026-10-10'), {
            'background-color': colors.range,
            ...corners(['0px', '14.5px', '14.5px', '0px']),
          });
          await expectDay(
            dayButton('2026-10-10'),
            colors.selected,
            colors.text,
            '700'
          );
        } else {
          await expect(dayCell('2026-10-06')).toHaveCSS(
            'background-color',
            TRANSPARENT
          );
          await expectDay(
            dayButton('2026-10-06'),
            colors.selected,
            colors.text,
            '700'
          );
        }

        const box = (await field.boundingBox())!;
        const panel = (await dialog.boundingBox())!;

        expect(
          await page.screenshot({
            clip: { ...box, height: panel.y + panel.height - box.y },
          })
        ).toMatchSnapshot(getSnapshotFileName(), toMatchSnapshot);
        /**
         * Hover styles sit under `@media (hover: hover)`, and headless Firefox
         * reports no hover pointer, so it shows no hover background.
         */
        const canHover = await page.evaluate(
          () => matchMedia('(hover: hover)').matches
        );
        const hovered = isRange
          ? ([
              ['2026-10-06', colors.text, '700'],
              ['2026-10-08', colors.text, '400'],
              ['2026-10-10', colors.text, '700'],
            ] as const)
          : ([
              ['2026-10-01', colors.text, '400'],
              ['2026-10-05', colors.today, '700'],
            ] as const);

        for (const [date, color, weight] of canHover ? hovered : []) {
          await dayButton(date).hover();
          await expectDay(dayButton(date), colors.hover, color, weight);
        }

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

  test('format, inclusive range limits and the month caption', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-07T12:00:00Z'));
    const picker = await mount(
      <DatePickerPlayground
        isRange
        appearance={appearance}
        withBounds
        format="MM/DD/YYYY"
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
        format="YYYY/MM/DD"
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

    const colors = COLORS[appearance];

    await expect(day(4)).toBeDisabled();
    await expect(day(21)).toBeDisabled();

    for (const disabled of [day(4), day(21)]) {
      await disabled.hover({ force: true });
      await expectDay(disabled, TRANSPARENT, colors.muted, '400');
    }

    await expect(page.getByRole('gridcell').filter({ has: day(7) })).toHaveCSS(
      'background-color',
      colors.range
    );
    await expectDay(day(7), TRANSPARENT, colors.today, '700');
    await day(10).click();
    await expect(day(5)).toBeEnabled();
    await expect(day(16)).toBeEnabled();
    await expect(day(17)).toBeDisabled();
    await day(16).click();
    await expect(trigger).toContainText('2026/10/10 - 2026/10/16');
    await expect(trigger).toBeFocused();
  });

  test('an empty picker opens on the given date', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-07T12:00:00Z'));
    await mount(
      <DatePickerPlayground
        isRange={false}
        appearance={appearance}
        isEmpty
        defaultVisibleDate="2027-02-10"
      />
    );
    await page.getByRole('button', { name: 'Date', exact: true }).click();
    await expect(
      page.getByRole('grid', { name: 'February 2027' })
    ).toBeVisible();
    const day = page.getByRole('button', { name: '2027-02-10' });

    await expect(day).toBeFocused();
    await expect(day).toHaveCSS('background-color', TRANSPARENT);
    await expect(page.locator('[aria-selected="true"]')).toHaveCount(0);
  });

  test('custom trigger, month headings and week start', async ({
    mount,
    page,
    appearance,
  }) => {
    const labels = {
      ...englishLabels,
      months: englishLabels.months.map((name) =>
        name === 'October' ? 'Octubre' : name
      ),
    };
    const props = { appearance, withCustomTrigger: true, isRange: false };

    await page.clock.setFixedTime(new Date('2026-10-06T12:00:00Z'));
    const picker = await mount(
      <DatePickerPlayground {...props} weekStart={0} />
    );
    const trigger = page.getByRole('button', { name: 'Reschedule' });

    await trigger.press('Enter');
    await expect(
      page.getByRole('button', { name: '2026-10-06' })
    ).toBeFocused();
    await expectDay(
      page.getByRole('button', { name: '2026-10-06' }),
      COLORS[appearance].selected,
      COLORS[appearance].today,
      '700'
    );
    await page.keyboard.press('Home');
    await expect(
      page.getByRole('button', { name: '2026-10-04' })
    ).toBeFocused();
    await picker.update(
      <DatePickerPlayground {...props} labels={labels} weekStart={0} />
    );
    await expect(
      page.getByRole('grid', { name: 'Octubre 2026' })
    ).toBeVisible();
    await page.keyboard.press('End');
    await expect(
      page.getByRole('button', { name: '2026-10-10', exact: true })
    ).toBeFocused();
    await picker.update(
      <DatePickerPlayground {...props} labels={labels} weekStart={1} />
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

  test('empty field and a disabled today', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.clock.setFixedTime(new Date('2026-10-04T12:00:00Z'));
    await mount(
      <DatePickerPlayground
        isRange={false}
        isEmpty
        withBounds
        appearance={appearance}
      />
    );
    const field = page.getByRole('button', { name: 'Date', exact: true });
    const calendar = page.getByRole('dialog').getByRole('group');
    const today = page.getByRole('button', { name: '2026-10-04' });

    await expect(field.locator('span').last()).toHaveText('');
    expect(await offsetIn(field, field)).toEqual([0, 0, 239, 35]);
    expect(await offsetIn(field.locator('svg'), field)).toEqual([
      10, 12, 11, 11,
    ]);
    await field.click();
    await expectStyles(calendar, corners(['4px', '4px', '4px', '4px']));
    await expect(today).toBeDisabled();
    await expectDay(today, TRANSPARENT, COLORS[appearance].muted, '400');
  });

  test('ignores a held Enter, follows the form tab order and keeps focus when a month arrow is disabled', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<FormPicker appearance={appearance} />);
    const trigger = page.getByRole('button', { name: 'Due date' });
    const dialog = page.getByRole('dialog');
    const after = page.getByRole('button', { name: 'After' });

    await trigger.focus();
    await page.keyboard.down('Enter');
    await expect(
      page.getByRole('button', { name: '2026-10-15' })
    ).toBeFocused();
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(dialog).toBeVisible();
    await page.keyboard.down('Enter');
    await expect(dialog).toHaveCount(0);
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(trigger).toBeFocused();
    await expect(dialog).toHaveCount(0);
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(dialog).toHaveCount(0);
    await expect(after).toBeFocused();

    await trigger.click();
    await page.keyboard.press('Shift+Tab');
    const next = page.getByRole('button', { name: 'Next month' });

    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(next).toBeDisabled();
    await expect(
      page.getByRole('button', { name: '2026-11-01' })
    ).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Shift+Tab');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test('returns focus to the trigger from a disabled button of the popup, not from a button outside', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SavingPicker appearance={appearance} />);
    const trigger = page.getByRole('button', { name: 'Due date' });
    const save = page.getByRole('button', { name: 'Save' });
    const cancel = page.getByRole('button', { name: 'Cancel' });
    const dialog = page.getByRole('dialog');

    await trigger.press('Enter');
    await save.press('Enter');
    await expect(save).toBeDisabled();
    await page.evaluate(() => window.dispatchEvent(new Event('saved')));
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();

    await trigger.press('Enter');
    await cancel.click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).not.toBeFocused();

    await trigger.press('Enter');
    await save.press('Enter');
    await expect(save).toBeDisabled();
    await cancel.click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).not.toBeFocused();
  });

  test('stays closed after Enter in a control of the popup closes it', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SavingPicker appearance={appearance} />);
    const trigger = page.getByRole('button', { name: 'Due date' });
    const dialog = page.getByRole('dialog');

    await trigger.press('Enter');
    await page.getByRole('textbox', { name: 'Note' }).press('Enter');
    await expect(trigger).toBeFocused();
    await expect(dialog).toHaveCount(0);
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
  });

  test('selects nothing by the Enter of another field that opens the popup', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<SavingPicker appearance={appearance} />);
    const day = page.getByRole('dialog').locator('[data-day][tabindex="0"]');

    await page.getByRole('textbox', { name: 'Search' }).press('Enter');
    await expect(day).toBeFocused();
    await day.press('Enter');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Due date' })).toBeFocused();
  });

  test('keeps the field, caption and weekday typography under a global span rule', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.addStyleTag({
      content: 'span { font: italic 700 19px/29px serif; }',
    });
    await mount(
      <DatePickerPlayground isRange={false} appearance={appearance} />
    );
    const field = page.getByRole('button', { name: 'Date', exact: true });
    const value = field.locator('span').last();

    await expect(value).toHaveText('06.10.2026');
    await field.click();
    const title = page.getByRole('dialog').locator('[aria-live]');

    const weekday = page
      .getByRole('dialog')
      .locator('[aria-hidden] span')
      .first();

    for (const text of [value, title]) {
      await expect(text).toHaveCSS('font-size', '15px');
      await expect(text).toHaveCSS('line-height', '20px');
    }

    for (const text of [value, title, weekday]) {
      await expect(text).toHaveCSS('font-weight', '400');
      await expect(text).toHaveCSS('font-style', 'normal');
      await expect(text).not.toHaveCSS('font-family', 'serif');
    }

    for (const part of [field, page.getByRole('dialog')]) {
      await expect(part).toHaveCSS('font-family', /PT Sans.*Arial/);
    }
  });

  test('the calendar has the font of its theme outside a popup', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<InlinePicker appearance={appearance} />);
    const calendar = page.getByRole('group');

    await expect(calendar).toHaveCSS('font-family', /PT Sans.*Arial/);
    await expect(calendar).toHaveCSS('font-weight', '400');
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
        const parent = (await scrollport.boundingBox())!;
        const panel = (await dialog.boundingBox())!;

        expect(panel.y + panel.height).toBeCloseTo(parent.y + parent.height, 0);
      } else {
        await expect.poll(readScroll).toBe(offset);
      }

      await page.keyboard.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(trigger).toBeFocused();
    }
  });

  test('scrolls only an ancestor that the user can scroll back', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 600, height: 400 });

    for (const place of ['clipped', 'fixed', 'page'] as const) {
      const picker = await mount(
        <CrampedPicker appearance={appearance} place={place} />
      );
      const trigger = page.getByRole('button', { name: 'Choose day' });
      const dialog = page.getByRole('dialog');

      await page.evaluate(() => window.scrollTo(0, 0));
      await trigger.click();
      await expect.poll(() => measureGap(trigger, dialog)).toEqual([0, 2]);
      expect(
        await page.getByTestId('place').evaluate((node) => node.scrollTop)
      ).toBe(0);

      const scrolled = await page.evaluate(() => window.scrollY);

      if (place === 'fixed') {
        expect(scrolled).toBe(0);
      } else {
        expect(scrolled).toBeGreaterThan(0);
      }

      await picker.unmount();
    }
  });

  test('keeps the trigger in view in a parent lower than the calendar', async ({
    mount,
    page,
    appearance,
  }) => {
    await page.setViewportSize({ width: 600, height: 400 });
    await mount(<CrampedPicker appearance={appearance} place="low" />);
    const trigger = page.getByRole('button', { name: 'Choose day' });
    const dialog = page.getByRole('dialog');
    const parent = page.getByTestId('place');

    await parent.evaluate((node) => {
      node.scrollTop = 100;
    });
    await trigger.click();
    await expect.poll(() => measureGap(trigger, dialog)).toEqual([0, 2]);
    expect(await parent.evaluate((node) => node.scrollTop)).toBe(180);
    await expect(trigger).toBeInViewport({ ratio: 1 });
  });

  test('shows the calendar over a layer with z-index 500', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(<LayeredPicker appearance={appearance} />);
    const trigger = page.getByRole('button', { name: 'Choose day' });
    const dialog = page.getByRole('dialog');

    await trigger.click();
    await expect.poll(() => measureGap(trigger, dialog)).toEqual([0, 2]);

    const covering = await dialog.evaluate((panel) => {
      const { left, top, width, height } = panel.getBoundingClientRect();
      const target = document.elementFromPoint(
        left + width / 2,
        top + height / 2
      );

      return panel.contains(target)
        ? 'calendar'
        : target?.closest('[data-testid]')?.getAttribute('data-testid');
    });

    expect(covering).toBe('calendar');
  });

  test('keeps its size with application texts, a narrow parent and another font', async ({
    mount,
    page,
    appearance,
  }) => {
    const labels = (september: string) => ({
      ...englishLabels,
      months: englishLabels.months.map((name) =>
        name === 'September' ? september : name
      ),
    });
    const picker = await mount(
      <ContentPicker appearance={appearance} labels={labels('Septiembre')} />
    );
    const field = page.getByRole('button', { name: 'Date', exact: true });
    const value = page.getByTestId('long');
    const icon = page.getByTestId('icon');

    const [iconX, iconY, ...iconSize] = await offsetIn(
      icon.locator('svg'),
      icon
    );

    expect([iconX, ...iconSize]).toEqual([0, 11, 11]);
    /**
     * The middle of the line, whose height the trigger takes from the browser.
     */
    const { height: lineHeight } = (await icon.boundingBox())!;

    expect(lineHeight).toBeGreaterThan(11);
    expect(iconY).toBeCloseTo((lineHeight - 11) / 2, 0);
    expect(await offsetIn(field, field)).toEqual([0, 0, 239, 35]);
    expect(await offsetIn(value, field)).toEqual([29, 8, 200, 20]);
    expect(
      await value.evaluate((node) => node.scrollWidth > node.clientWidth)
    ).toBe(true);

    await field.click();
    const calendar = page.getByRole('dialog').getByRole('group');
    const title = calendar.locator('[aria-live]');

    for (const [name, isFontMissing] of [
      ['Septiembre', false],
      ['Setembro', false],
      ['Septiembre', true],
    ] as const) {
      await picker.update(
        <ContentPicker appearance={appearance} labels={labels(name)} />
      );
      await expect(title).toHaveText(`${name} 2026`);

      if (isFontMissing) {
        await page.addStyleTag({
          content: '* { font-family: monospace !important; }',
        });
      }

      expect(await offsetIn(calendar, calendar)).toEqual([0, 0, 239, 237]);
      expect((await title.boundingBox())!.height).toBe(20);
      expect(
        await title.evaluate((node) => node.scrollWidth <= node.clientWidth)
      ).toBe(true);
    }
  });

  test('shows the browser focus outline for the keyboard', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <DatePickerPlayground isRange={false} appearance={appearance} />
    );
    const field = page.getByRole('button', { name: 'Date', exact: true });
    const day = page.getByRole('button', { name: '2026-10-06' });
    const next = page.getByRole('button', { name: 'Next month' });

    await expect(field).toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Tab');
    await field.focus();
    await expect(field).not.toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Enter');
    await expect(day).toBeFocused();
    await expect(day).not.toHaveCSS('outline-style', 'none');
    await page.keyboard.press('Shift+Tab');
    await expect(next).toBeFocused();
    await expect(next).not.toHaveCSS('outline-style', 'none');
  });

  test.describe('touch', () => {
    test.use({ hasTouch: true });

    test('selects a range by two taps in the reverse order', async ({
      mount,
      page,
      appearance,
    }) => {
      await mount(<DatePickerPlayground isRange appearance={appearance} />);
      const field = page.getByRole('button', { name: 'Date', exact: true });

      await field.tap();
      await page.getByRole('button', { name: '2026-10-15' }).tap();
      await expect(field).toContainText('06.10.2026 - 10.10.2026');
      await page.getByRole('button', { name: '2026-10-12' }).tap();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await expect(field).toContainText('12.10.2026 - 15.10.2026');
    });
  });

  test.describe('daylight saving time', () => {
    /**
     * Midnight of September 6, 2026 does not exist in this time zone. The
     * fixed time is the evening of that day, already September 7 in UTC.
     */
    test.use({ timezoneId: 'America/Santiago' });

    test('keeps the calendar day when the clocks change at midnight', async ({
      mount,
      page,
      appearance,
    }) => {
      await page.clock.setFixedTime(new Date('2026-09-07T01:00:00Z'));
      await mount(
        <DatePickerPlayground isRange={false} isEmpty appearance={appearance} />
      );
      const field = page.getByRole('button', { name: 'Date', exact: true });
      const day = (date: string) => page.getByRole('button', { name: date });

      await field.press('Enter');
      await expect(day('2026-09-06')).toBeFocused();
      await expect(day('2026-09-06')).toHaveAttribute('aria-current', 'date');
      await page.keyboard.press('ArrowLeft');
      await expect(day('2026-09-05')).toBeFocused();
      await page.keyboard.press('ArrowRight');
      await page.keyboard.press('ArrowRight');
      await expect(day('2026-09-07')).toBeFocused();
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('Enter');
      await expect(field).toContainText('06.09.2026');
    });
  });
});
