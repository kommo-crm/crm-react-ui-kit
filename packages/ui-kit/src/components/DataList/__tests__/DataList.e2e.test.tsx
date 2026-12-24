import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';

import {
  DataListLayoutPlaygroundItem,
  DataListPrimaryPlaygroundItem,
  type DataListPlaygroundProps,
} from './DataList.e2e-playground';

export const combinations = multiCartesian<DataListPlaygroundProps>([
  {
    isDisabled: [false, true],
    isInvalid: [false, true],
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

test.describe('DataList Layout', () => {
  test('layout', async ({
    mount,
    appearance,
    expectScreenshotClippedToContent,
  }) => {
    await mount(
      <DataListLayoutPlaygroundItem appearance={appearance} props={{}} />
    );
    await expectScreenshotClippedToContent();
  });
});
