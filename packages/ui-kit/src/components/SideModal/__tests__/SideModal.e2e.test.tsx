import React from 'react';
import { expect } from '@playwright/experimental-ct-react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Appearance } from '@ui-kit/lib/appearance';
import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  SideModalPlaygroundItem,
  type SideModalTestProps,
} from './SideModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<SideModalTestProps>([
  { content: ['short'], hasCrossCloseButton: [true, false] },
  { content: ['short'], title: ['none'], hasFooter: [true] },
  { content: ['short'], isLoading: [true] },
  {
    content: ['short'],
    title: ['short', 'several lines'],
    hasHeaderActions: [true],
    hasTabs: [true, false],
  },
  {
    content: ['higher than screen'],
    hasTabs: [true],
    hasFooter: [true],
    isScrolledToEnd: [true, false],
  },
  {
    content: ['long word'],
    hasCrossCloseButton: [true, false],
    hasFooter: [true],
    stageWidth: [320],
  },
]);

for (const props of combinations) {
  test.describe('SideModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth ?? 900);
        await mount(
          <SideModalPlaygroundItem appearance={appearance} props={props} />
        );

        /**
         * `ScrollArea` mounts the scrollbar only after it measures the content.
         */
        if (props.content === 'higher than screen') {
          await page.locator('[data-orientation="vertical"]').waitFor();
        }

        if (props.isScrolledToEnd) {
          await page
            .locator('[data-radix-scroll-area-viewport]')
            .evaluate((viewport) => {
              viewport.scrollTop = viewport.scrollHeight;
            });
        }

        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of multiCartesian<SideModalTestProps>([
  { content: ['short'] },
])) {
  test.describe('SideModal Focused', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth ?? 900);
        await mount(
          <SideModalPlaygroundItem appearance={appearance} props={props} />
        );
        /**
         * `:focus-visible` needs the keyboard: the panel is focused, and the
         * cross is the next stop.
         */
        await expect(page.getByRole('dialog')).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(page.getByRole('button', { name: 'Close' })).toBeFocused();
        await expectScreenshotClippedToContent();
      }
    );
  });
}

test('SideModal: should keep the distance of the theme between the title and the buttons', async ({
  mount,
  page,
}) => {
  await setStageWidth(page, 900);
  await mount(
    <SideModalPlaygroundItem
      appearance={Appearance.DEFAULT}
      props={{ content: 'short', hasHeaderActions: true }}
    />
  );

  const title = await page.getByRole('heading').boundingBox();
  const edit = await page.getByRole('button', { name: 'Edit' }).boundingBox();

  expect(edit!.x - (title!.x + title!.width)).toBeCloseTo(16);
});

test('SideModal: should take the look of the cross in every state from the theme', async ({
  mount,
  page,
  browserName,
}) => {
  test.skip(
    browserName === 'firefox',
    'Hover styles apply under (hover: hover), which headless Firefox does not match'
  );

  await setStageWidth(page, 900);
  await mount(
    <SideModalPlaygroundItem
      appearance={Appearance.DEFAULT}
      props={{ content: 'short' }}
    />
  );
  await page.addStyleTag({
    content: `[aria-label='Close'] {
      --crm-ui-kit-side-modal-cross-close-button-hover-color: rgb(1, 1, 1) !important;
      --crm-ui-kit-side-modal-cross-close-button-hover-background: rgb(2, 2, 2) !important;
      --crm-ui-kit-side-modal-cross-close-button-disabled-color: rgb(3, 3, 3) !important;
      --crm-ui-kit-side-modal-cross-close-button-disabled-background: rgb(4, 4, 4) !important;
      --crm-ui-kit-side-modal-cross-close-button-disabled-cursor: help !important;
    }`,
  });

  const cross = page.getByRole('button', { name: 'Close' });

  await expect(cross).not.toHaveCSS('color', 'rgb(1, 1, 1)');

  await cross.hover();
  await expect(cross).toHaveCSS('color', 'rgb(1, 1, 1)');
  await expect(cross).toHaveCSS('background-color', 'rgb(2, 2, 2)');

  /**
   * The pointer is still over the cross: the disabled state wins.
   */
  await cross.evaluate((node: HTMLButtonElement) => {
    node.disabled = true;
  });
  await expect(cross).toHaveCSS('color', 'rgb(3, 3, 3)');
  await expect(cross).toHaveCSS('background-color', 'rgb(4, 4, 4)');
  await expect(cross).toHaveCSS('cursor', 'help');
});
