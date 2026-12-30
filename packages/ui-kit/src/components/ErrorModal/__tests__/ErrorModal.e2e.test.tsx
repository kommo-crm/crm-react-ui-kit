import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  ErrorModalPlaygroundItem,
  type ErrorModalTestProps,
} from './ErrorModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<ErrorModalTestProps>([
  { title: ['short'], hasFooter: [true, false] },
  { title: ['short'], hasDescription: [true] },
  { title: ['several lines'] },
  { title: ['long word'], stageWidth: [320] },
]);

for (const props of combinations) {
  test.describe('ErrorModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ErrorModalPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
