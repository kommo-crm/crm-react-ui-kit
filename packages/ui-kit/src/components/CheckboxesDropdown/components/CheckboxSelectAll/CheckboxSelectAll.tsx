import React, { forwardRef, useContext, useLayoutEffect, useRef } from 'react';
import cx from 'classnames';

import { Checkbox as KitCheckbox } from '@ui-kit/components/Checkbox/Checkbox';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import {
  type CheckboxProps,
  RowCheckbox,
  RowCheckboxContext,
} from '../Checkbox';

import s from './CheckboxesDropdownCheckboxSelectAll.module.css';

type El = HTMLInputElement;

const DISPLAY_NAME = 'CheckboxesDropdown.CheckboxSelectAll';

export const CheckboxSelectAll = forwardRef<El, CheckboxProps>((props, ref) => {
  const { className, onClick, ...rest } = props;

  const { selection, onToggleAll, isDisabled, isLoading } =
    useCheckboxesDropdownContext(DISPLAY_NAME);

  const rowState = useContext(RowCheckboxContext);

  const inputRef = useRef<El>(null);

  const isIndeterminate = selection === 'some';

  /**
   * The native input tells a screen reader of the partial selection only
   * through the `indeterminate` property, which has no attribute.
   */
  useLayoutEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = isIndeterminate;
    }
  });

  if (rowState) {
    return (
      <RowCheckbox
        {...rest}
        ref={ref}
        className={className}
        onClick={onClick}
        state={rowState}
      />
    );
  }

  return (
    <KitCheckbox
      {...rest}
      ref={mergeRefs(inputRef, ref)}
      className={cx(s.checkbox_select_all, className)}
      isChecked={selection !== 'none'}
      checkedStyle={isIndeterminate ? 'indeterminate' : 'mark'}
      isDisabled={isDisabled || isLoading}
      onClick={onClick}
      onChange={onToggleAll}
    />
  );
});

CheckboxSelectAll.displayName = DISPLAY_NAME;
