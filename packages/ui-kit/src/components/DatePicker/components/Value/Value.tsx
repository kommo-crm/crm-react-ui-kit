import React, { forwardRef, useContext } from 'react';
import cx from 'classnames';

import { ButtonValueId, useDatePicker } from '../../DatePicker.context';

import { formatSelection } from './formatSelection';
import type { DatePickerValueProps } from './Value.props';

import s from './DatePickerValue.module.css';

const DISPLAY_NAME = 'DatePicker.Value';

export const Value = forwardRef<HTMLSpanElement, DatePickerValueProps>(
  ({ format = 'DD.MM.YYYY', children, className, ...props }, ref) => {
    const { value } = useDatePicker(DISPLAY_NAME);
    const id = useContext(ButtonValueId);

    return (
      <span {...props} id={id} ref={ref} className={cx(s.value, className)}>
        {children ?? formatSelection(value, format)}
      </span>
    );
  }
);

Value.displayName = DISPLAY_NAME;
