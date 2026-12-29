import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  SuccessModalPlaygroundItem,
  type SuccessModalTestProps,
} from './SuccessModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<SuccessModalTestProps>([
  { title: ['short'] },
  { title: ['short'], hasDescription: [false], hasFooter: [false] },
  { title: ['several lines'] },
  { title: ['long word'], stageWidth: [320] },
]);

for (const props of combinations) {
  test.describe('SuccessModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <SuccessModalPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
