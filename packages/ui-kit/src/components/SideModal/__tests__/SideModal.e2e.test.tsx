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
  { content: ['short'], hasCloseCrossButton: [true, false] },
  { content: ['short'], title: ['none'], hasFooter: [true] },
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
    hasCloseCrossButton: [true, false],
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
