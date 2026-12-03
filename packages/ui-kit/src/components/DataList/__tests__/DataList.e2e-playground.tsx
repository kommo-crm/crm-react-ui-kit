import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import {
  InlineInput,
  InlineInputPrimaryTheme,
  type InlineInputTheme,
} from '@ui-kit/components/InlineInput';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';

import { DataList, DataListPrimaryTheme, useDataListItem } from '..';

/**
 * The height of the control is equal to the height of the term row.
 */
const InlineInputDataListTheme: InlineInputTheme = {
  ...InlineInputPrimaryTheme,
  '--crm-ui-kit-inline-input-height': '32px',
  '--crm-ui-kit-inline-input-line-height': '32px',
};

export interface DataListPlaygroundProps {
  /**
   * Are the items disabled.
   */
  isDisabled?: boolean;
  /**
   * Are the items invalid.
   */
  isInvalid?: boolean;
}

const InputControl = ({ isDisabled }: { isDisabled?: boolean }) => {
  const { id, isInvalid } = useDataListItem();

  return (
    <InlineInput
      id={id}
      theme={InlineInputDataListTheme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      invalidDescription="Name is invalid"
      placeholder="Anna"
    />
  );
};

const CheckboxControl = ({ isDisabled }: { isDisabled?: boolean }) => {
  const { id, isInvalid } = useDataListItem();

  return (
    <Checkbox
      id={id}
      theme={CheckboxLightTheme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
    />
  );
};

const TermForControl = ({ children }: { children: string }) => {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
};

export const DataListPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListPlaygroundProps>) => (
  <ComponentPlayground<DataListPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({ isDisabled, isInvalid }) => (
      <DataList
        theme={DataListPrimaryTheme}
        termWidth={160}
        style={{ width: 480 }}
      >
        <DataList.Item>
          <DataList.Term>Work email</DataList.Term>
          <DataList.Value>example@mail.com</DataList.Value>
        </DataList.Item>
        <DataList.Item isDisabled={isDisabled} isInvalid={isInvalid}>
          <TermForControl>Customer name</TermForControl>
          <DataList.Value>
            <InputControl isDisabled={isDisabled} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item isDisabled={isDisabled} isInvalid={isInvalid}>
          <TermForControl>Agreement</TermForControl>
          <DataList.Value>
            <CheckboxControl isDisabled={isDisabled} />
          </DataList.Value>
        </DataList.Item>
        <DataList.Item isDisabled={isDisabled}>
          <DataList.Term>User terms</DataList.Term>
          <DataList.Value>
            <Switcher theme={SwitcherPrimaryTheme} isDisabled={isDisabled} />
          </DataList.Value>
        </DataList.Item>
      </DataList>
    )}
  </ComponentPlayground>
);
