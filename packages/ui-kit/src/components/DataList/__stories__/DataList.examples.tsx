import React from 'react';

import {
  InlineInput,
  InlineInputPrimaryLargeTheme,
} from '@ui-kit/components/InlineInput';
import {
  Checkbox,
  CheckboxLightTheme,
  type CheckboxThemeType,
} from '@ui-kit/components/Checkbox';

import { DataList, useDataListItem } from '..';

/**
 * Controls shared by the stories and the e2e playground. They show how to
 * connect a control with `DataList.Item` through `useDataListItem`.
 */

/**
 * `DataList.Term` linked with the control of the closest item.
 */
export const TermForControl = ({ children }: { children: string }) => {
  const { id } = useDataListItem();

  return <DataList.Term htmlFor={id}>{children}</DataList.Term>;
};

interface InputControlProps {
  value?: string;
  onChange?: (value: string) => void;
  /**
   * Text of the own tooltip of `InlineInput`, shown when the item is invalid.
   */
  invalidDescription?: string;
}

export const InputControl = ({
  value,
  onChange,
  invalidDescription,
}: InputControlProps) => {
  const { id, isDisabled, isInvalid } = useDataListItem();

  return (
    <InlineInput
      id={id}
      theme={InlineInputPrimaryLargeTheme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      invalidDescription={invalidDescription}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder="Anna"
    />
  );
};

interface CheckboxControlProps {
  /**
   * Makes the checkbox controlled. If omitted, it is uncontrolled.
   */
  isChecked?: boolean;
  onChange?: (isChecked: boolean) => void;
  theme?: CheckboxThemeType;
}

export const CheckboxControl = ({
  isChecked,
  onChange,
  theme = CheckboxLightTheme,
}: CheckboxControlProps) => {
  const { id, isDisabled, isInvalid } = useDataListItem();

  if (isChecked === undefined) {
    return (
      <Checkbox
        id={id}
        theme={theme}
        isDisabled={isDisabled}
        isInvalid={isInvalid}
        onChange={(e) => onChange?.(e.target.checked)}
      />
    );
  }

  return (
    <Checkbox
      id={id}
      theme={theme}
      isDisabled={isDisabled}
      isInvalid={isInvalid}
      isChecked={isChecked}
      onChange={(e) => onChange?.(e.target.checked)}
    />
  );
};

/**
 * A tall value: three lines of the same text.
 */
export const MultilineValue = ({ children }: { children: string }) => (
  <>
    <div>{children}</div>
    <div>{children}</div>
    <div>{children}</div>
  </>
);
