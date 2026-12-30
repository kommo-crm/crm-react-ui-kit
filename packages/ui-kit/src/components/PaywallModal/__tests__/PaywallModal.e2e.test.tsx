import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { Platform } from '@ui-kit/lib/platform';

import { setStageWidth } from '@ui-kit/tests/e2e/setStageWidth';
import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  PaywallModalSmallPlaygroundItem,
  PaywallModalLargePlaygroundItem,
  type PaywallModalTestProps,
} from './PaywallModal.e2e-playground';

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'The window has no platform-specific styles'
);

const smallCombinations = multiCartesian<PaywallModalTestProps>([
  { title: ['short', 'several lines'] },
  { title: ['long word'], stageWidth: [320] },
  { hasRibbon: [false], hasCancel: [false] },
  { isAccepting: [true] },
]);

const largeCombinations = multiCartesian<PaywallModalTestProps>([
  { title: ['short', 'several lines'] },
  { title: ['long word'], stageWidth: [480] },
]);

for (const props of smallCombinations) {
  test.describe('PaywallModal Small', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth);
        await mount(
          <PaywallModalSmallPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );

        if (props.isAccepting) {
          await page.getByRole('button', { name: 'Go to billing' }).click();
        }

        await expectScreenshotClippedToContent();
      }
    );
  });
}

for (const props of largeCombinations) {
  test.describe('PaywallModal Large', () => {
    test(
      prettyProps(props),
      async ({ mount, page, appearance, expectScreenshotClippedToContent }) => {
        await setStageWidth(page, props.stageWidth ?? 1040);
        await mount(
          <PaywallModalLargePlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
