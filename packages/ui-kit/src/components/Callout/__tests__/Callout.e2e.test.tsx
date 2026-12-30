import React from 'react';
import { expect } from '@playwright/experimental-ct-react';
import { type Page } from '@playwright/test';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import {
  CalloutInfoPlaygroundItem,
  CalloutSuccessPlaygroundItem,
  CalloutWarningPlaygroundItem,
  CalloutErrorPlaygroundItem,
  CalloutCasePlaygroundItem,
  type CalloutTestProps,
  type CalloutCaseTestProps,
  type CalloutThemeName,
} from './Callout.e2e-playground';

export const combinations = multiCartesian<CalloutTestProps>([
  { shortContent: [true, false] },
  { shortContent: [true, false], isClosable: [true] },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('Callout Info', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CalloutInfoPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('Callout Success', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CalloutSuccessPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('Callout Warning', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CalloutWarningPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });

  test.describe('Callout Error', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CalloutErrorPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

/**
 * Skips the cases of the describe block on every platform but web: Callout
 * has no platform-specific styles.
 */
const skipOtherPlatforms = () => {
  test.skip(
    ({ platform }) => platform !== Platform.WEB,
    'Callout has no platform-specific styles'
  );
};

const KIT_THEMES = [
  'CalloutInfoTheme',
  'CalloutSuccessTheme',
  'CalloutWarningTheme',
  'CalloutErrorTheme',
] as const satisfies readonly CalloutThemeName[];

/**
 * Background colors of the design, in the default and the alternative appearance.
 */
const BACKGROUNDS: Record<
  (typeof KIT_THEMES)[number],
  Record<Appearance, string>
> = {
  CalloutInfoTheme: {
    [Appearance.DEFAULT]: 'rgb(229, 238, 255)',
    [Appearance.ALTERNATIVE]: 'rgb(38, 75, 121)',
  },
  CalloutSuccessTheme: {
    [Appearance.DEFAULT]: 'rgb(227, 243, 237)',
    [Appearance.ALTERNATIVE]: 'rgb(24, 42, 57)',
  },
  CalloutWarningTheme: {
    [Appearance.DEFAULT]: 'rgb(254, 247, 236)',
    [Appearance.ALTERNATIVE]: 'rgb(43, 61, 67)',
  },
  CalloutErrorTheme: {
    [Appearance.DEFAULT]: 'rgb(253, 225, 225)',
    [Appearance.ALTERNATIVE]: 'rgb(15, 34, 49)',
  },
};

const CLOSE_ICON_COLORS: Record<Appearance, string> = {
  [Appearance.DEFAULT]: 'rgb(107, 109, 114)',
  [Appearance.ALTERNATIVE]: 'rgb(128, 146, 173)',
};

const CLOSE_HOVER_BACKGROUNDS: Record<Appearance, string> = {
  [Appearance.DEFAULT]: 'rgb(228, 228, 228)',
  [Appearance.ALTERNATIVE]: 'rgb(16, 37, 53)',
};

const ICON_COLORS: Record<Appearance, string> = {
  [Appearance.DEFAULT]: 'rgb(54, 59, 68)',
  [Appearance.ALTERNATIVE]: 'rgb(242, 242, 242)',
};

const snapshotCases: Array<[string, string, CalloutCaseTestProps]> = [
  [
    'Callout States',
    'without icon',
    {
      themeName: 'CalloutInfoTheme',
      content: 'multiLine',
      isClosable: true,
      isIconAvailable: false,
      parentWidth: 592,
    },
  ],
  [
    'Callout States',
    'empty',
    { themeName: 'CalloutInfoTheme', content: 'empty', isClosable: true },
  ],
  [
    'Callout Heavy Content',
    'long text in a narrow parent',
    {
      themeName: 'CalloutInfoTheme',
      content: 'longSpanish',
      isClosable: true,
      parentWidth: 240,
    },
  ],
];

for (const [group, name, props] of snapshotCases) {
  test.describe(group, () => {
    skipOtherPlatforms();

    test(
      name,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <CalloutCasePlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test.describe('Callout Close Button', () => {
  skipOtherPlatforms();

  test('hover', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CalloutCasePlaygroundItem
        appearance={appearance}
        props={{
          themeName: 'CalloutInfoTheme',
          content: 'singleLine',
          isClosable: true,
        }}
      />
    );
    await page.getByRole('button').hover();

    await expectScreenshotClippedToContent();
  });

  test('focus-visible', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CalloutCasePlaygroundItem
        appearance={appearance}
        props={{
          themeName: 'CalloutInfoTheme',
          content: 'singleLine',
          isClosable: true,
        }}
      />
    );
    await page.getByRole('button').focus();

    await expect(page.getByRole('button')).toBeFocused();
    await expectScreenshotClippedToContent();
  });

  test('pressed', async ({
    mount,
    page,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <CalloutCasePlaygroundItem
        appearance={appearance}
        props={{
          themeName: 'CalloutInfoTheme',
          content: 'singleLine',
          isClosable: true,
        }}
      />
    );
    await page.getByRole('button').hover();
    await page.mouse.down();

    await expectScreenshotClippedToContent();

    await page.mouse.up();
  });
});

/**
 * Mounts a measured case and waits for the fonts: the text metrics change
 * once the font loads.
 */
const withFonts = async <T,>(page: Page, mounting: Promise<T>) => {
  const component = await mounting;

  await page.evaluate(() => document.fonts.ready);

  return component;
};

test.describe('Callout Measurements', () => {
  skipOtherPlatforms();

  for (const themeName of KIT_THEMES) {
    test(`background of ${themeName}`, async ({ mount, page, appearance }) => {
      const component = await withFonts(
        page,
        mount(
          <CalloutCasePlaygroundItem
            appearance={appearance}
            props={{ themeName, content: 'singleLine' }}
          />
        )
      );

      await expect(component.getByTestId('callout')).toHaveCSS(
        'background-color',
        BACKGROUNDS[themeName][appearance]
      );
    });
  }

  for (const themeName of [
    'CalloutInfoTheme',
    'ConsumerThemeWithoutCloseIconColor',
  ] as const) {
    test(`close icon color of ${themeName}`, async ({
      mount,
      page,
      appearance,
    }) => {
      const component = await withFonts(
        page,
        mount(
          <CalloutCasePlaygroundItem
            appearance={appearance}
            props={{ themeName, content: 'singleLine', isClosable: true }}
          />
        )
      );
      const button = component.getByRole('button');

      await expect(button).toHaveCSS('color', CLOSE_ICON_COLORS[appearance]);

      await button.hover();

      await expect(button).toHaveCSS(
        'background-color',
        CLOSE_HOVER_BACKGROUNDS[appearance]
      );
      await expect(button).toHaveCSS('color', CLOSE_ICON_COLORS[appearance]);
      await expect(page.locator('button path')).toHaveCSS(
        'fill',
        CLOSE_ICON_COLORS[appearance]
      );
    });
  }

  test('close icon color of a consumer theme', async ({
    mount,
    page,
    appearance,
  }) => {
    const component = await mount(
      <CalloutCasePlaygroundItem
        appearance={appearance}
        props={{
          themeName: 'ConsumerThemeWithCloseIconColor',
          content: 'singleLine',
          isClosable: true,
        }}
      />
    );

    await expect(component.getByRole('button')).toHaveCSS(
      'color',
      'rgb(1, 2, 3)'
    );
    await expect(page.locator('button path')).toHaveCSS('fill', 'rgb(1, 2, 3)');
  });

  test('close button keeps the height of a single line', async ({
    mount,
    page,
    appearance,
  }) => {
    const getHeight = async (isClosable: boolean) => {
      const component = await withFonts(
        page,
        mount(
          <CalloutCasePlaygroundItem
            appearance={appearance}
            props={{
              themeName: 'CalloutInfoTheme',
              content: 'singleLine',
              isClosable,
            }}
          />
        )
      );
      const { height } = (await component
        .getByTestId('callout')
        .boundingBox())!;

      await component.unmount();

      return height;
    };

    const heightWithoutClose = await getHeight(false);
    const heightWithClose = await getHeight(true);

    expect(heightWithClose).toBe(heightWithoutClose);
  });

  test('close button offsets', async ({ mount, page, appearance }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{
            themeName: 'CalloutInfoTheme',
            content: 'singleLine',
            isClosable: true,
          }}
        />
      )
    );
    const callout = (await component.getByTestId('callout').boundingBox())!;
    const button = (await component.getByRole('button').boundingBox())!;

    expect(button.width).toBe(24);
    expect(button.height).toBe(24);
    expect(button.y - callout.y).toBe(12);
    expect(callout.x + callout.width - (button.x + button.width)).toBe(12);
  });

  for (const isIconAvailable of [true, false]) {
    test(`text offset ${isIconAvailable ? 'with' : 'without'} icon`, async ({
      mount,
      page,
      appearance,
    }) => {
      const component = await withFonts(
        page,
        mount(
          <CalloutCasePlaygroundItem
            appearance={appearance}
            props={{
              themeName: 'CalloutInfoTheme',
              content: 'singleLine',
              isIconAvailable,
            }}
          />
        )
      );
      const callout = await component.getByTestId('callout').boundingBox();
      const text = await component.getByText('Short text').boundingBox();

      expect(text!.x - callout!.x).toBe(isIconAvailable ? 40 : 12);
    });
  }

  test('corner radius', async ({ mount, page, appearance }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{
            themeName: 'CalloutInfoTheme',
            content: 'singleLine',
            isClosable: true,
          }}
        />
      )
    );

    await expect(component.getByTestId('callout')).toHaveCSS(
      'border-radius',
      '4px'
    );
    await expect(component.getByRole('button')).toHaveCSS(
      'border-radius',
      '4px'
    );
  });

  test('theme icon', async ({ mount, page, appearance }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{ themeName: 'CalloutInfoTheme', content: 'singleLine' }}
        />
      )
    );
    const callout = component.getByTestId('callout');
    const icon = callout.locator(':scope > svg');
    const calloutBox = (await callout.boundingBox())!;
    const iconBox = (await icon.boundingBox())!;

    expect(iconBox.width).toBe(20);
    expect(iconBox.height).toBe(20);
    expect(iconBox.x - calloutBox.x).toBe(12);
    expect(iconBox.y - calloutBox.y).toBe(12);
    await expect(icon).toHaveCSS('color', ICON_COLORS[appearance]);
  });

  for (const [themeName, content] of [
    ['CalloutInfoTheme', 'singleLine'],
    ['CalloutInfoTheme', 'plainText'],
    ['ConsumerThemeWithoutTextKeys', 'singleLine'],
    ['ConsumerThemeWithoutTextKeys', 'plainText'],
  ] as const) {
    test(`line of ${content} is level with the icon on a page with a taller line, ${themeName}`, async ({
      mount,
      page,
      appearance,
    }) => {
      const component = await withFonts(
        page,
        mount(
          <CalloutCasePlaygroundItem
            appearance={appearance}
            props={{ themeName, content, parentLineHeight: '24px' }}
          />
        )
      );
      const callout = component.getByTestId('callout');
      const iconBox = (await callout.locator(':scope > svg').boundingBox())!;
      const contentBox = (await callout.locator(':scope > div').boundingBox())!;

      expect(contentBox.y).toBe(iconBox.y);
      expect(contentBox.height).toBe(iconBox.height);
    });
  }

  test('plain text takes the font size and the line height of the root', async ({
    mount,
    appearance,
  }) => {
    const component = await mount(
      <CalloutCasePlaygroundItem
        appearance={appearance}
        props={{
          themeName: 'CalloutInfoTheme',
          content: 'plainText',
          style: { fontSize: 13, lineHeight: '18px' },
        }}
      />
    );
    const content = component.getByTestId('callout').locator(':scope > div');

    await expect(content).toHaveCSS('font-size', '13px');
    await expect(content).toHaveCSS('line-height', '18px');
  });

  test('lines of a large text do not overlap', async ({
    mount,
    page,
    appearance,
  }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{ themeName: 'CalloutInfoTheme', content: 'largeText' }}
        />
      )
    );
    const content = component.getByTestId('callout').locator(':scope > div');
    const { height } = (await content.boundingBox())!;

    /**
     * Two lines of 24px.
     */
    expect(height).toBeGreaterThanOrEqual(48);
  });

  test('close icon size and horizontal position', async ({
    mount,
    page,
    appearance,
  }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{
            themeName: 'CalloutInfoTheme',
            content: 'singleLine',
            isClosable: true,
          }}
        />
      )
    );
    const button = component.getByRole('button');
    const buttonBox = (await button.boundingBox())!;
    const iconBox = (await button.locator('svg').boundingBox())!;

    expect(iconBox.width).toBe(16);
    expect(iconBox.height).toBe(16);
    expect(iconBox.x - buttonBox.x).toBe(4);
  });

  test('gap between text and close button', async ({
    mount,
    page,
    appearance,
  }) => {
    const component = await withFonts(
      page,
      mount(
        <CalloutCasePlaygroundItem
          appearance={appearance}
          props={{
            themeName: 'CalloutInfoTheme',
            content: 'multiLine',
            isClosable: true,
            parentWidth: 592,
          }}
        />
      )
    );
    const callout = component.getByTestId('callout');
    const gap = await callout.evaluate((node) => {
      const content = node.querySelector(':scope > div')!;
      const textRight =
        content.getBoundingClientRect().right -
        parseFloat(getComputedStyle(content).paddingRight);

      return (
        node.querySelector('button')!.getBoundingClientRect().left - textRight
      );
    });

    expect(gap).toBe(8);
  });
});
