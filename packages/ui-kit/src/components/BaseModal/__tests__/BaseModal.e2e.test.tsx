import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  BaseModalPlaygroundItem,
  type BaseModalTestProps,
} from './BaseModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<BaseModalTestProps>([
  { content: ['text', 'higher than screen'] },
  { content: ['higher than screen'], isScrolledToEnd: [true] },
  { content: ['long word'], stageWidth: [320] },
  { content: ['text'], isLoading: [true] },
  { content: ['text'], hasCloseCrossButton: [true] },
]);

for (const props of combinations) {
  test.describe('BaseModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <BaseModalPlaygroundItem appearance={appearance} props={props} />
        );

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
