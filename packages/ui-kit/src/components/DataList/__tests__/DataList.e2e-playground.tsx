import React from 'react';

import { Appearance } from '@ui-kit/lib/appearance';
import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import {
  InlineInput,
  InlineInputPrimaryTheme,
  type InlineInputTheme,
} from '@ui-kit/components/InlineInput';
import {
  Checkbox,
  CheckboxDarkTheme,
  CheckboxLightTheme,
} from '@ui-kit/components/Checkbox';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';

import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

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

const CheckboxControl = ({
  isDisabled,
  appearance,
}: {
  isDisabled?: boolean;
  appearance: Appearance;
}) => {
  const { id, isInvalid } = useDataListItem();

  return (
    <Checkbox
      id={id}
      theme={
        appearance === Appearance.ALTERNATIVE
          ? CheckboxDarkTheme
          : CheckboxLightTheme
      }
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
        as="div"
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
            <CheckboxControl isDisabled={isDisabled} appearance={appearance} />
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

const MultilineValue = () => (
  <>
    <div>Multiline value</div>
    <div>Multiline value</div>
    <div>Multiline value</div>
  </>
);

/**
 * Layout of the term column: `dl` tags, alignment of the term,
 * a term cut with the ellipsis and a percent width.
 */
export const DataListLayoutPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListPlaygroundProps>) => (
  <ComponentPlayground<DataListPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {() => (
      <div style={{ width: 480 }}>
        <DataList as="dl" theme={DataListPrimaryTheme} termWidth={120}>
          <DataList.Item>
            <DataList.Term>Align start</DataList.Term>
            <DataList.Value>
              <MultilineValue />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item align="center">
            <DataList.Term>Align center</DataList.Term>
            <DataList.Value>
              <MultilineValue />
            </DataList.Value>
          </DataList.Item>
          <DataList.Item>
            <DataList.Term>Long term title that does not fit</DataList.Term>
            <DataList.Value>
              <Text theme={TextPrimaryTheme} size="ms">
                example@mail.com
              </Text>
            </DataList.Value>
          </DataList.Item>
        </DataList>
        <DataList as="dl" theme={DataListPrimaryTheme} termWidth="50%">
          <DataList.Item>
            <DataList.Term>Half width</DataList.Term>
            <DataList.Value>example@mail.com</DataList.Value>
          </DataList.Item>
        </DataList>
      </div>
    )}
  </ComponentPlayground>
);
