import React from 'react';

import { test } from '@crm-react-ui-kit-e2e/test';

import { multiCartesian, prettyProps } from '@ui-kit/tests/e2e/utils';
import { Platform } from '@ui-kit/lib/platform';

import {
  SearchPlaygroundItem,
  type SearchTestProps,
} from './Search.e2e-playground';

const LONG_QUERY = 'Peso argentino convertible del año';

const combinations = multiCartesian<SearchTestProps>([
  { defaultValue: ['', 'Eur', LONG_QUERY] },
  { defaultValue: ['Eur'], hasOwnIcons: [true] },
  { defaultValue: ['', LONG_QUERY], width: [150], placeholder: ['Buscar'] },
]);

test.skip(
  ({ platform }) => platform !== Platform.WEB,
  'Search has no platform-specific styles'
);

for (const props of combinations) {
  const label = prettyProps(props);

  test.describe('Search', () => {
    test(
      label,
      async ({ mount, appearance, expectScreenshotClippedToContent }) => {
        await mount(
          <SearchPlaygroundItem appearance={appearance} props={props} />
        );
        await expectScreenshotClippedToContent();
      }
    );
  });
}
