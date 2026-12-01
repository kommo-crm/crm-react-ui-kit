import React from 'react';

import { Appearance } from '@ui-kit/lib/appearance';
import {
  ComponentPlayground,
  ComponentPlaygroundProps,
} from '@ui-kit/tests/e2e/ComponentPlayground';
import {
  Input,
  InputDarkTheme,
  InputLightTheme,
} from '@ui-kit/components/Input';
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
      const inputTheme =
        appearance === Appearance.ALTERNATIVE
          ? InputDarkTheme
          : InputLightTheme;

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
            <Input
              id={id}
              aria-describedby={hintId}
              theme={inputTheme}
              isInvalid={invalid}
              isDisabled={isDisabled}
              placeholder="Anna"
            />
          ),
          renderHint: hasHint
            ? ({ isInvalid: invalid }) =>
                invalid
                  ? 'Name is invalid'
                  : 'Provide full name of the customer'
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
