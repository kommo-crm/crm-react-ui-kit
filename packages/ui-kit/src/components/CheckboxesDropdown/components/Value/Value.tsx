import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useCheckboxesDropdownContext } from '../../CheckboxesDropdown.context';

import { type ValueProps } from './Value.props';

import s from './CheckboxesDropdownValue.module.css';

type El = HTMLSpanElement;

const DISPLAY_NAME = 'CheckboxesDropdown.Value';

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { label, className, children, ...rest } = props;

  const { selection, value } = useCheckboxesDropdownContext(DISPLAY_NAME);

  return (
    <span {...rest} ref={ref} className={cx(s.value, className)}>
      {label !== undefined && label !== null && (
        <span className={s.label}>{label}</span>
      )}
      <span className={s.text}>{children({ selection, value })}</span>
    </span>
  );
});

Value.displayName = DISPLAY_NAME;
