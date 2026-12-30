import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  ConfirmModalPlaygroundItem,
  type ConfirmModalTestProps,
} from './ConfirmModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const combinations = multiCartesian<ConfirmModalTestProps>([
  { text: ['short', 'several lines'] },
  { text: ['long word'], stageWidth: [320] },
  { isDanger: [false] },
  { isAccepting: [true] },
]);

for (const props of combinations) {
  test.describe('ConfirmModal', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <ConfirmModalPlaygroundItem appearance={appearance} props={props} />
        );

        if (props.isAccepting) {
          await page.getByRole('button', { name: 'Delete' }).click();
        }

        await expectScreenshotClippedToContent();
      }
    );
  });
}
