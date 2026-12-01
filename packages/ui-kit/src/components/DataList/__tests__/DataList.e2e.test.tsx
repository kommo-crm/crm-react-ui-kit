import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  DataListPrimaryPlaygroundItem,
  type DataListPlaygroundProps,
} from './DataList.e2e-playground';

export const combinations = multiCartesian<DataListPlaygroundProps>([
  {
    isDisabled: [false, true],
    isInvalid: [false, true],
    hasHint: [false, true],
  },
]);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('DataList Primary', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <DataListPrimaryPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
