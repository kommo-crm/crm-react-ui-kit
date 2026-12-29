import React, { forwardRef } from 'react';
import cx from 'classnames';

import { Checkbox as KitCheckbox } from '@ui-kit/components/Checkbox/Checkbox';

import { noop } from '@ui-kit/utils';

import { type CheckboxProps } from './Checkbox.props';
import { type RowCheckboxState } from './Checkbox.context';

import s from './CheckboxesDropdownCheckbox.module.css';

type El = HTMLInputElement;

/**
 * The row toggles the option: the checkbox ignores its own change.
 */
const handleChange = noop;

/**
 * Class of the checkbox of a row: a click on it toggles the row, unlike
 * a click on a field of the consumer inside the row.
 */
export const ROW_CHECKBOX_CLASS = s.row_checkbox;

/**
 * Checkbox that only shows the state of its row: the row takes the clicks
 * and the keys and tells the state to a screen reader, so the checkbox is
 * out of the Tab order and of the accessibility tree.
 */
export const RowCheckbox = forwardRef<
  El,
  CheckboxProps & { state: RowCheckboxState }
>((props, ref) => {
  const { state, className, ...rest } = props;
  const { isChecked, isIndeterminate, className: stateClassName } = state;

  return (
    <KitCheckbox
      {...rest}
      ref={ref}
      className={cx(s.row_checkbox, stateClassName, className)}
      isChecked={isChecked}
      checkedStyle={isIndeterminate ? 'indeterminate' : 'mark'}
      onChange={handleChange}
      tabIndex={-1}
      aria-hidden
    />
  );
});

RowCheckbox.displayName = 'RowCheckbox';
