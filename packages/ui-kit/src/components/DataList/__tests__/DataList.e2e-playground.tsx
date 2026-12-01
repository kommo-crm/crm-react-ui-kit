import React from 'react';

import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import {
  InlineInput,
  InlineInputPrimaryTheme,
} from '@ui-kit/components/InlineInput';
import { Checkbox, CheckboxLightTheme } from '@ui-kit/components/Checkbox';
import { Switcher, SwitcherPrimaryTheme } from '@ui-kit/components/Switcher';
import { Text, TextPrimaryTheme } from '@ui-kit/components/Text';

import { DataList, DataListPrimaryTheme, type DataListEntry } from '..';

export interface DataListPlaygroundProps {
  /**
   * Is the entry with the control disabled.
   */
  isDisabled?: boolean;
  /**
   * Is the entry with the control invalid.
   */
  isInvalid?: boolean;
  /**
   * Render the hint under the control.
   */
  hasHint?: boolean;
}

export const DataListPrimaryPlaygroundItem = ({
  appearance,
  props,
}: ComponentPlaygroundProps<DataListPlaygroundProps>) => (
  <ComponentPlayground<DataListPlaygroundProps>
    appearance={appearance}
    props={props}
  >
    {({ isDisabled, isInvalid, hasHint }) => {
      const data: DataListEntry[] = [
        {
          key: 'email',
          renderTerm: () => 'Work email',
          renderValue: () => (
            <Text theme={TextPrimaryTheme} size="ms">
              example@mail.com
            </Text>
          ),
        },
        {
          key: 'name',
          isField: true,
          isDisabled,
          isInvalid,
          renderTerm: () => 'Customer name',
          renderValue: ({ id, hintId, isInvalid: invalid }) => (
            <InlineInput
              id={id}
              aria-describedby={hintId}
              theme={InlineInputPrimaryTheme}
              isDisabled={isDisabled}
              isInvalid={invalid}
              invalidDescription="Name is invalid"
              placeholder="Anna"
            />
          ),
          renderHint: hasHint
            ? ({ isInvalid: invalid }) =>
                invalid ? null : 'Provide full name of the customer'
            : undefined,
        },
        {
          key: 'agreement',
          isField: true,
          isDisabled,
          isInvalid,
          renderTerm: () => 'Agreement',
          renderValue: ({ id, hintId, isInvalid: invalid }) => (
            <Checkbox
              id={id}
              aria-describedby={hintId}
              theme={CheckboxLightTheme}
              isDisabled={isDisabled}
              isInvalid={invalid}
            />
          ),
          renderHint: hasHint
            ? ({ isInvalid: invalid }) =>
                invalid ? 'Accept the terms to continue' : 'Required'
            : undefined,
        },
        {
          key: 'terms',
          isDisabled,
          renderTerm: () => 'User terms',
          renderValue: () => (
            <Switcher theme={SwitcherPrimaryTheme} isDisabled={isDisabled} />
          ),
        },
      ];

      return (
        <DataList
          theme={DataListPrimaryTheme}
          as="div"
          termWidth={160}
          style={{ width: 480 }}
          data={data}
        />
      );
    }}
  </ComponentPlayground>
);
