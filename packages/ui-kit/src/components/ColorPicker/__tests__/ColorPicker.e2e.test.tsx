import React from 'react';
import type { Locator, Page } from '@playwright/test';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';
import { Platform } from '@ui-kit/lib/platform';
import { Appearance } from '@ui-kit/lib/appearance';

import {
  ColorPickerFieldPlaygroundItem,
  ColorPickerInlinePlaygroundItem,
  ColorPickerPlaygroundItem,
  type ColorPickerInlinePlaygroundProps,
  type ColorPickerPlaygroundProps,
} from './ColorPicker.e2e-playground';
import {
  CHANGES_ID,
  FIELD_ID,
  INLINE_ID,
  OPEN_REPORTS_ID,
  TRIGGER_ID,
} from './ColorPicker.e2e-constants';

const LONG_LABEL = 'Cor personalizada do botão de encerramento';
const LONG_LABEL_ES = 'Color personalizado del botón de cierre';

const popupCases = multiCartesian<ColorPickerPlaygroundProps>([
  { side: ['bottom', 'top'] },
  { align: ['start'] },
  { slot: ['before', 'after'] },
  { slot: ['after'], slotText: [LONG_LABEL] },
]);

/**
 * Cases added after the first snapshots: they run in one browser.
 */
const chromiumCases: Array<{
  props: ColorPickerPlaygroundProps;
  appearances: Appearance[];
}> = [
  {
    props: { slot: 'before', slotText: LONG_LABEL_ES },
    appearances: [Appearance.DEFAULT, Appearance.ALTERNATIVE],
  },
  {
    props: { hasFallbackFont: true },
    appearances: [Appearance.DEFAULT],
  },
];

const inlineCases = multiCartesian<ColorPickerInlinePlaygroundProps>([
  {},
  { width: [160] },
]);

/**
 * Colors of the design in the light and the dark theme.
 */
const COLORS = {
  [Appearance.DEFAULT]: {
    content: 'rgb(255, 255, 255)',
    hex: 'rgb(251, 251, 251)',
    prefix: 'rgb(237, 237, 237)',
    border: 'rgb(227, 227, 227)',
    text: 'rgb(54, 59, 68)',
    secondary: 'rgb(107, 109, 114)',
  },
  [Appearance.ALTERNATIVE]: {
    content: 'rgb(21, 48, 67)',
    hex: 'rgb(15, 34, 49)',
    prefix: 'rgb(21, 48, 67)',
    border: 'rgb(40, 72, 96)',
    text: 'rgb(242, 242, 242)',
    secondary: 'rgb(128, 146, 173)',
  },
};

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'ColorPicker has no platform-specific styles'
);

/**
 * Removes the focus the popup gives to the HEX field on opening:
 * the design shows no focus.
 */
const blur = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());

/**
 * Waits for the fonts and two frames: the fonts move the trigger,
 * and the popup follows it on the next frame.
 */
const settle = (page: Page) =>
  page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });
  });

const parts = (page: Page) => {
  const dialog = page.getByRole('dialog');

  return {
    trigger: page.locator(`#${TRIGGER_ID}`),
    dialog,
    strip: dialog.locator('> div').first(),
    body: dialog.locator('> div').nth(1),
    arrow: dialog.locator('svg'),
  };
};

const box = async (locator: Locator) => {
  const rect = await locator.boundingBox();

  expect(rect).not.toBeNull();

  return rect!;
};

for (const props of popupCases) {
  test.describe('ColorPicker', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPickerPlaygroundItem appearance={appearance} props={props} />
        );
        await expect(page.getByRole('dialog')).toBeVisible();
        await blur(page);
        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const { props, appearances } of chromiumCases) {
  test.describe('ColorPicker', () => {
    test.skip(
      ({ browserName, appearance }) =>
        browserName !== 'chromium' || !appearances.includes(appearance),
      'A new case of ColorPicker is snapshotted in one browser'
    );

    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPickerPlaygroundItem appearance={appearance} props={props} />
        );
        await expect(page.getByRole('dialog')).toBeVisible();
        await blur(page);
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test.describe('ColorPicker Keyboard Focus', () => {
  test('focus-visible on hex', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <ColorPickerPlaygroundItem appearance={appearance} props={{}} />
    );

    const input = page.getByRole('textbox', { name: 'Hex color' });

    await input.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(`#${TRIGGER_ID}`)).toBeFocused();
    await page.keyboard.press('Tab');

    await expect(input).toBeFocused();
    await expect(input).toHaveCSS('outline-style', 'solid');
    await page.evaluate(() => document.fonts.ready);
    await input.evaluate((node: HTMLInputElement) => {
      node.style.caretColor = 'transparent';
    });
    /**
     * Tab scrolls the page to the field, and the clip is measured from the top.
     */
    await page.evaluate(() => window.scrollTo(0, 0));
    await expectScreenshotClippedToContent();
  });
});

for (const props of inlineCases) {
  test.describe('ColorPicker Inline', () => {
    test(
      prettyProps(props),
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <ColorPickerInlinePlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test.describe('ColorPicker Measurements', () => {
  test('popup geometry', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPickerPlaygroundItem appearance={appearance} props={{}} />
    );
    await blur(page);

    await settle(page);

    const { trigger, dialog, strip, body, arrow } = parts(page);
    const triggerBox = await box(trigger);
    const dialogBox = await box(dialog);
    const bodyBox = await box(body);
    const stripBox = await box(strip);
    const arrowBox = await box(arrow);

    await expect(dialog).toHaveAttribute('data-side', 'bottom');
    expect(dialogBox.width).toBe(232);
    expect(dialogBox.height).toBe(244);
    expect(bodyBox.width).toBe(232);
    expect(bodyBox.height).toBe(232);
    expect(stripBox.height).toBe(12);
    expect(stripBox.y).toBeCloseTo(triggerBox.y + triggerBox.height, 0);
    expect(arrowBox.y - stripBox.y).toBeCloseTo(2, 0);
    expect(arrowBox.width).toBe(22);
    expect(arrowBox.x + arrowBox.width / 2).toBeCloseTo(
      dialogBox.x + dialogBox.width / 2,
      0
    );
    expect(dialogBox.x + dialogBox.width / 2).toBeCloseTo(
      triggerBox.x + triggerBox.width / 2,
      0
    );
    await expect(body).toHaveCSS('padding-top', '20px');
    await expect(body).toHaveCSS('padding-left', '20px');
    await expect(body).toHaveCSS('border-top-left-radius', '4px');
    await expect(body).toHaveCSS(
      'box-shadow',
      'rgba(0, 0, 0, 0.4) 0px 5px 20px 1px'
    );
    await expect(body).toHaveCSS(
      'background-color',
      COLORS[appearance].content
    );
    await expect(arrow).toHaveCSS('fill', COLORS[appearance].content);
  });

  test('popup above the trigger', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPickerPlaygroundItem
        appearance={appearance}
        props={{ side: 'top' }}
      />
    );

    await settle(page);

    const { trigger, dialog, strip, arrow } = parts(page);
    const triggerBox = await box(trigger);
    const dialogBox = await box(dialog);
    const stripBox = await box(strip);
    const arrowBox = await box(arrow);

    await expect(dialog).toHaveAttribute('data-side', 'top');
    expect(dialogBox.height).toBe(244);
    expect(stripBox.y).toBeCloseTo(dialogBox.y + 232, 0);
    expect(stripBox.y + stripBox.height).toBeCloseTo(triggerBox.y, 0);
    expect(triggerBox.y - (arrowBox.y + arrowBox.height)).toBeCloseTo(2, 0);
  });

  test('flips above when there is no room below', async ({
    mount,
    page,
    appearance,
  }) => {
    const viewport = page.viewportSize()!;

    await mount(
      <ColorPickerPlaygroundItem
        appearance={appearance}
        props={{ triggerTop: viewport.height - 80 }}
      />
    );

    const { trigger, dialog } = parts(page);

    await expect(dialog).toHaveAttribute('data-side', 'top');
    /**
     * The trigger moves once the playground fonts load: the popup has to follow it.
     */
    await expect
      .poll(async () => (await box(trigger)).y - (await box(dialog)).y)
      .toBe(244);
  });

  test('start alignment', async ({ mount, page, appearance }) => {
    await mount(
      <ColorPickerPlaygroundItem
        appearance={appearance}
        props={{ align: 'start' }}
      />
    );

    const { trigger, dialog } = parts(page);

    expect((await box(dialog)).x).toBeCloseTo((await box(trigger)).x, 0);
  });

  test('controls', async ({ mount, page, appearance, browserName }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem appearance={appearance} props={{}} />
    );

    const root = page.locator(`#${INLINE_ID}`);
    const colors = COLORS[appearance];
    const geometry = await root.evaluate((node) => {
      const [range, hex, hue] = Array.from(node.children) as HTMLElement[];
      const input = hex.querySelector('input')!;
      const prefix = hex.querySelector('[aria-hidden="true"]')!;
      const dot = range.firstElementChild!;
      const track = hue.firstElementChild!;
      const marker = hue.lastElementChild!;
      const rect = (el: Element) => el.getBoundingClientRect().toJSON();
      const after = getComputedStyle(hex, '::after');
      const arrowStyle = getComputedStyle(marker, '::before');

      return {
        root: rect(node),
        range: rect(range),
        hex: rect(hex),
        input: rect(input),
        prefix: rect(prefix),
        hue: rect(hue),
        track: rect(track),
        dot: rect(dot),
        marker: rect(marker),
        rangeRadius: [
          getComputedStyle(range).borderTopLeftRadius,
          getComputedStyle(range).borderBottomLeftRadius,
        ],
        hexRadius: [
          getComputedStyle(hex).borderTopLeftRadius,
          getComputedStyle(hex).borderBottomLeftRadius,
        ],
        border: [
          after.borderTopWidth,
          after.borderLeftWidth,
          after.borderBottomWidth,
          after.borderLeftColor,
        ],
        markerColor: arrowStyle.backgroundColor,
        markerArrowWidth: arrowStyle.width,
      };
    });

    expect(geometry.root.width).toBe(192);
    expect(geometry.root.height).toBe(192);
    expect(geometry.range).toMatchObject({ width: 156, height: 156 });
    expect(geometry.hex).toMatchObject({ width: 156, height: 36 });
    expect(geometry.hex.y).toBe(geometry.range.bottom);
    expect(geometry.prefix).toMatchObject({ width: 40, height: 36 });
    expect(geometry.input.width).toBe(116);
    expect(geometry.hue).toMatchObject({ width: 26, height: 156 });
    expect(geometry.hue.x - geometry.range.right).toBe(10);
    expect(geometry.hue.y).toBe(geometry.range.y);
    expect(geometry.track.width).toBe(10);
    expect(geometry.track.x - geometry.hue.x).toBe(8);
    expect(geometry.dot).toMatchObject({ width: 13, height: 13 });
    expect(geometry.marker).toMatchObject({ width: 26, height: 12 });
    expect(geometry.markerArrowWidth).toBe('7px');
    expect(geometry.markerColor).toBe(colors.secondary);
    expect(geometry.rangeRadius).toEqual(['4px', '0px']);
    expect(geometry.hexRadius).toEqual(['0px', '4px']);
    expect(geometry.border).toEqual(['0px', '1px', '1px', colors.border]);

    const input = page.getByRole('textbox', { name: 'Hex color' });
    const prefix = root
      .locator('[aria-hidden="true"]')
      .filter({ hasText: '#' });

    await expect(input).toHaveValue('404dd4');
    await expect(input).toHaveCSS('padding-left', '8px');
    await expect(input).toHaveCSS('padding-right', '8px');
    await expect(input).toHaveCSS('text-align', 'center');
    await expect(input).toHaveCSS('font-size', '15px');
    /**
     * Firefox raises the line height of every text input to 21px whatever
     * the style says: the field keeps its 36px height.
     */
    await expect(input).toHaveCSS(
      'line-height',
      browserName === 'firefox' ? '21px' : '20px'
    );
    await expect(input).toHaveCSS('font-weight', '400');
    await expect(input).toHaveCSS('color', colors.text);
    await expect(input).toHaveCSS('background-color', colors.hex);
    await expect(prefix).toHaveCSS('font-family', 'Arial, sans-serif');
    await expect(prefix).toHaveCSS('font-size', '22px');
    await expect(prefix).toHaveCSS('line-height', '35px');
    await expect(prefix).toHaveCSS('font-weight', '700');
    await expect(prefix).toHaveCSS('color', colors.secondary);
    await expect(prefix).toHaveCSS('background-color', colors.prefix);
  });

  test('hex keeps its font and padding when Input styles load later', async ({
    mount,
    page,
    appearance,
    browserName,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem appearance={appearance} props={{}} />
    );

    const input = page.getByRole('textbox', { name: 'Hex color' });

    /**
     * Copies the rules of the Input classes to the end of the page,
     * as a consumer bundle that loads the Input styles last.
     */
    await input.evaluate((node) => {
      const classes = Array.from(node.classList).map((name) => `.${name}`);
      const texts: string[] = [];

      for (const sheet of Array.from(document.styleSheets)) {
        for (const rule of Array.from(sheet.cssRules)) {
          const selectors =
            rule instanceof CSSStyleRule
              ? rule.selectorText.split(/[\s,:>+~]/)
              : [];

          if (classes.some((name) => selectors.includes(name))) {
            texts.push(rule.cssText);
          }
        }
      }

      const style = document.createElement('style');

      style.textContent = texts.join('\n');
      document.head.append(style);
    });

    await expect(input).toHaveCSS('padding-left', '8px');
    await expect(input).toHaveCSS('padding-right', '8px');
    await expect(input).toHaveCSS('font-size', '15px');
    await expect(input).toHaveCSS('font-weight', '400');
    await expect(input).toHaveCSS(
      'line-height',
      browserName === 'firefox' ? '21px' : '20px'
    );
  });

  test('range paints the HSV color under each point', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem appearance={appearance} props={{}} />
    );

    const range = page.locator(`#${INLINE_ID} > div`).first();
    const png = (await range.screenshot()).toString('base64');
    /**
     * Points away from the marker; hue 235° comes from #404dd4.
     */
    const pixels = await page.evaluate(async (data) => {
      const image = new Image();

      image.src = `data:image/png;base64,${data}`;
      await image.decode();

      const canvas = document.createElement('canvas');
      const scale = image.width / 156;

      canvas.width = image.width;
      canvas.height = image.height;

      const context = canvas.getContext('2d')!;

      context.drawImage(image, 0, 0);

      return [
        [40, 3],
        [78, 3],
        [30, 120],
      ].map(([x, y]) =>
        Array.from(
          context
            .getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1)
            .data.slice(0, 3)
        )
      );
    }, png);

    const expected = [
      [185, 191, 250],
      [125, 135, 250],
      [48, 48, 59],
    ];

    pixels.forEach((pixel, index) => {
      pixel.forEach((channel, i) => {
        expect(Math.abs(channel - expected[index][i])).toBeLessThanOrEqual(6);
      });
    });
  });

  test('narrow parent keeps both controls', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem
        appearance={appearance}
        props={{ width: 160 }}
      />
    );

    const sizes = await page.locator(`#${INLINE_ID}`).evaluate((node) => {
      const [range, hex, hue] = Array.from(node.children).map((el) =>
        el.getBoundingClientRect()
      );
      const parent = node.parentElement!.getBoundingClientRect();

      return {
        right: Math.max(range.right, hex.right, hue.right),
        parentRight: parent.right - 20,
        range: [range.width, range.height],
        hue: hue.width,
      };
    });

    expect(sizes.right).toBeLessThanOrEqual(sizes.parentRight + 0.5);
    expect(sizes.range[0]).toBeCloseTo(sizes.range[1], 0);
    expect(sizes.hue).toBe(26);
  });
});

/**
 * Returns the colors the picker reported through `onChange`, oldest first.
 */
const changes = async (page: Page) =>
  ((await page.locator(`#${CHANGES_ID}`).textContent()) ?? '')
    .split(' ')
    .filter(Boolean);

const lastChange = async (page: Page) => (await changes(page)).at(-1);

/**
 * Returns the parts of the inline picker: the range, its dot,
 * the hue slider and its marker.
 */
const controls = (page: Page) => {
  const root = page.locator(`#${INLINE_ID}`);
  const range = root.locator('> div').first();
  const hue = root.locator('> div').last();

  return {
    range,
    dot: range.locator('> span'),
    hue,
    marker: hue.locator('> span').last(),
  };
};

const center = (rect: {
  x: number;
  y: number;
  width: number;
  height: number;
}) => ({
  x: rect.x + rect.width / 2,
  y: rect.y + rect.height / 2,
});

test.describe('ColorPicker Pointer', () => {
  test('hue slider gives red at both edges and cyan in the middle', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem
        appearance={appearance}
        props={{ value: '#00ff00' }}
      />
    );

    const { hue, marker } = controls(page);
    const hueBox = await box(hue);
    const x = hueBox.x + hueBox.width / 2;
    const markerOffset = async () =>
      center(await box(marker)).y - (await box(hue)).y;

    await page.mouse.move(x, hueBox.y + 30);
    await page.mouse.down();
    await page.mouse.move(x, 1, { steps: 3 });
    await page.mouse.up();

    await expect.poll(() => lastChange(page)).toBe('#ff0000');
    expect(await markerOffset()).toBeCloseTo(0, 0);

    await page.mouse.click(x, hueBox.y + hueBox.height / 2);

    await expect.poll(() => lastChange(page)).toBe('#00ffff');
    expect(await markerOffset()).toBeCloseTo(hueBox.height / 2, 0);

    await page.mouse.move(x, hueBox.y + hueBox.height - 30);
    await page.mouse.down();
    await page.mouse.move(x, hueBox.y + hueBox.height + 100, { steps: 3 });
    await page.mouse.up();

    await expect.poll(() => lastChange(page)).toBe('#ff0000');
    expect(await markerOffset()).toBeCloseTo(hueBox.height, 0);
  });

  test('range drag outside stays on the border', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem
        appearance={appearance}
        props={{ value: '#800000' }}
      />
    );

    const { range, dot } = controls(page);
    const rangeBox = await box(range);
    const start = center(rangeBox);
    const dotCenter = async () => center(await box(dot));

    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    await page.mouse.move(rangeBox.x + rangeBox.width + 150, 1, { steps: 3 });

    await expect.poll(() => lastChange(page)).toBe('#ff0000');

    const topRight = await dotCenter();

    expect(topRight.x).toBeCloseTo(rangeBox.x + rangeBox.width, 0);
    expect(topRight.y).toBeCloseTo(rangeBox.y, 0);

    await page.mouse.move(1, rangeBox.y + rangeBox.height + 150, {
      steps: 3,
    });

    await expect.poll(() => lastChange(page)).toBe('#000000');

    const bottomLeft = await dotCenter();

    expect(bottomLeft.x).toBeCloseTo(rangeBox.x, 0);
    expect(bottomLeft.y).toBeCloseTo(rangeBox.y + rangeBox.height, 0);
    await page.mouse.up();
  });
});

test.describe('ColorPicker Touch', () => {
  test.skip(
    ({ browserName }) => browserName !== 'chromium',
    'Playwright drives several fingers only through the Chromium DevTools protocol'
  );
  test.use({ hasTouch: true });

  test('one finger picks, a second one does not take over, a cancelled touch frees the range', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem
        appearance={appearance}
        props={{ isScrollable: true }}
      />
    );

    const cdp = await page.context().newCDPSession(page);
    const { range } = controls(page);
    const rangeBox = await box(range);
    const at = (x: number, y: number) => ({
      x: rangeBox.x + rangeBox.width * x,
      y: rangeBox.y + rangeBox.height * y,
    });
    const touch = (
      type: 'touchStart' | 'touchMove' | 'touchEnd' | 'touchCancel',
      touchPoints: Array<{ id: number; x: number; y: number }>
    ) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const input = page.getByRole('textbox', { name: 'Hex color' });

    await touch('touchStart', [{ id: 1, ...at(0.5, 0.5) }]);
    await touch('touchMove', [{ id: 1, ...at(1, 0) }]);
    /**
     * The top right corner holds the pure hue of #404dd4.
     */
    const picked = '0016ff';

    await expect(input).toHaveValue(picked);
    await expect.poll(() => lastChange(page)).toBe(`#${picked}`);

    await touch('touchStart', [
      { id: 1, ...at(1, 0) },
      { id: 2, ...at(0.2, 0.8) },
    ]);
    await touch('touchMove', [
      { id: 1, ...at(1, 0) },
      { id: 2, ...at(0.1, 0.9) },
    ]);
    await expect(input).toHaveValue(picked);

    await touch('touchCancel', []);
    /**
     * The left edge of the range holds the grays.
     */
    await touch('touchStart', [{ id: 3, ...at(0, 0.5) }]);
    await touch('touchEnd', []);

    await expect(input).toHaveValue(/^([\da-f]{2})\1\1$/);
    await expect
      .poll(() => lastChange(page))
      .toBe(`#${await input.inputValue()}`);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test('a swipe outside the controls scrolls the page', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerInlinePlaygroundItem
        appearance={appearance}
        props={{ isScrollable: true }}
      />
    );

    const cdp = await page.context().newCDPSession(page);
    const rangeBox = await box(controls(page).range);
    const x = rangeBox.x + rangeBox.width + 100;
    const y = rangeBox.y + rangeBox.height;

    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ id: 1, x, y }],
    });

    for (const step of [1, 2, 3, 4, 5]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ id: 1, x, y: y - step * 30 }],
      });
    }

    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });

    await expect
      .poll(() => page.evaluate(() => window.scrollY))
      .toBeGreaterThan(0);
    expect(await changes(page)).toEqual([]);
  });
});

test.describe('ColorPicker Controlled Open', () => {
  test('field click opens, outside click closes, each change reported once', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerFieldPlaygroundItem appearance={appearance} props={{}} />
    );

    const field = page.locator(`#${FIELD_ID}`);
    const reports = page.locator(`#${OPEN_REPORTS_ID}`);
    const dialog = page.getByRole('dialog');

    await expect(dialog).toBeHidden();

    await field.click();
    await expect(reports).toHaveText('true');
    await expect(reports).toHaveAttribute('data-open', 'true');
    await expect(dialog).toBeVisible();
    await expect(field).toBeFocused();

    const hexBox = await box(page.getByRole('textbox', { name: 'Hex color' }));

    await field.click();
    await page.mouse.click(hexBox.x + 20, hexBox.y - 40);
    await expect(dialog).toBeVisible();
    await expect(reports).toHaveText('true');

    const viewport = page.viewportSize()!;

    await page.mouse.click(viewport.width - 5, viewport.height - 5);
    await expect(reports).toHaveText('true false');
    await expect(reports).toHaveAttribute('data-open', 'false');
    await expect(dialog).toBeHidden();

    await field.click();
    await expect(reports).toHaveText('true false true');
    await expect(dialog).toBeVisible();
  });
});

test.describe('ColorPicker Measurements', () => {
  test('pointer focus on hex has no outline, keyboard focus has one', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerPlaygroundItem appearance={appearance} props={{}} />
    );

    const input = page.getByRole('textbox', { name: 'Hex color' });

    await input.focus();
    await page.keyboard.press('Shift+Tab');
    await expect(page.locator(`#${TRIGGER_ID}`)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await expect(input).toHaveCSS('outline-style', 'solid');

    await blur(page);
    await input.click();
    await expect(input).toBeFocused();
    await expect(input).toHaveCSS('outline-style', 'none');
  });

  test('hex keeps six digits and the prefix in a fallback font', async ({
    mount,
    page,
    appearance,
  }) => {
    await mount(
      <ColorPickerPlaygroundItem
        appearance={appearance}
        props={{ hasFallbackFont: true }}
      />
    );
    await blur(page);
    await settle(page);

    const input = page.getByRole('textbox', { name: 'Hex color' });
    const prefix = page
      .getByRole('dialog')
      .locator('[aria-hidden="true"]')
      .filter({ hasText: '#' });

    await expect(input).toHaveCSS('font-family', 'sans-serif');
    await expect(input).toHaveValue('404dd4');

    const fits = (node: Element) => ({
      width: node.scrollWidth <= node.clientWidth,
      height: node.scrollHeight <= node.clientHeight,
    });

    expect(await input.evaluate(fits)).toEqual({ width: true, height: true });
    expect(await prefix.evaluate(fits)).toEqual({ width: true, height: true });
  });
});
