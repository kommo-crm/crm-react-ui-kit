import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import { type DataListItemProps } from '..';

import {
  DataListPrimaryPlaygroundItem,
  DataListTruncatedPlaygroundItem,
} from './DataList.e2e-playground';

export const combinations = multiCartesian<DataListItemProps>([
  {
    isDisabled: [false, true],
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

  test.describe('DataList Truncated', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <DataListTruncatedPlaygroundItem
            appearance={appearance}
            props={props}
          />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
