import React, {
  forwardRef,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { Checkbox as KitCheckbox } from '@ui-kit/components/Checkbox/Checkbox';

import { mergeRefs } from '@ui-kit/lib/utils';
import { noop } from '@ui-kit/utils';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { ButtonLoadingContext } from '../Button';
import {
  type CheckboxProps,
  RowCheckbox,
  RowCheckboxContext,
} from '../Checkbox';

import s from './CheckboxesDropdownCheckboxSelectAll.module.css';

type El = HTMLInputElement;

const DISPLAY_NAME = 'CheckboxesDropdown.CheckboxSelectAll';

export const CheckboxSelectAll = forwardRef<El, CheckboxProps>((props, ref) => {
  const { className, ...rest } = props;

  const { selection, onToggleAll, isDisabled } =
    useCheckboxesDropdownContext(DISPLAY_NAME);

  const isLoading = useContext(ButtonLoadingContext);

  const rowState = useContext(RowCheckboxContext);

  const inputRef = useRef<El>(null);
  const refs = useMemo(() => mergeRefs(inputRef, ref), [ref]);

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

  const handleChange = isLoading ? noop : onToggleAll;

  if (rowState) {
    return <RowCheckbox {...props} ref={ref} state={rowState} />;
  }

  /**
   * The kit checkbox hides its input: a click on the box is passed to it.
   * A label would do the same, but a label inside an outer label is invalid.
   */
  const handleBoxClick = (event: React.MouseEvent<HTMLSpanElement>) => {
    if (event.target === inputRef.current) {
      return;
    }

    /**
     * Cancels the activation of an outer label: it would click its own control.
     */
    event.preventDefault();
    inputRef.current?.click();
  };

  return (
    <span
      role="presentation"
      className={s.checkbox_select_all}
      onClick={handleBoxClick}
    >
      <KitCheckbox
        {...rest}
        ref={refs}
        className={className}
        isChecked={selection !== 'none'}
        checkedStyle={isIndeterminate ? 'indeterminate' : 'mark'}
        isDisabled={isDisabled}
        /**
         * While the options load the checkbox keeps its look, as in the
         * design, and ignores changes: `disabled` would grey it out.
         */
        aria-disabled={isLoading || undefined}
        onChange={handleChange}
      />
    </span>
  );
});

CheckboxSelectAll.displayName = DISPLAY_NAME;
