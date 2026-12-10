import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';

import { DataList, DataListPrimaryTheme, type DataListItemProps } from '..';

export const DataListPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListItemProps>) => (
  <ComponentPlayground<DataListItemProps> appearance={appearance} props={props}>
    {(p) => (
      <DataList theme={DataListPrimaryTheme}>
        <DataList.Item {...p}>
          <DataList.Term>User ID</DataList.Term>
          <DataList.Value>12345</DataList.Value>
        </DataList.Item>
        <DataList.Item {...p}>
          <DataList.Term>
            Long term that does not fit the term column and gets truncated
          </DataList.Term>
          <DataList.Value>Value</DataList.Value>
        </DataList.Item>
        <DataList.Item {...p}>
          <DataList.Term>Enable notifications</DataList.Term>
          <DataList.Value>Value</DataList.Value>
          <DataList.Hint>
            Minimize chat apps within a single button
          </DataList.Hint>
        </DataList.Item>
      </DataList>
    )}
  </ComponentPlayground>
);
