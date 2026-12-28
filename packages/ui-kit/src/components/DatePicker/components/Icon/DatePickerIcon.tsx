import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';
import type { DatePickerIconProps } from './Icon.props';

import s from './DatePickerIcon.module.css';

const DISPLAY_NAME = 'DatePicker.Icon';

export const Icon = forwardRef<HTMLSpanElement, DatePickerIconProps>(
  (
    { children = <CalendarIcon focusable="false" />, className, ...props },
    ref
  ) => {
    const { value } = useDatePicker(DISPLAY_NAME);

    return (
      <span
        aria-hidden="true"
        {...props}
        ref={ref}
        className={cx(s.icon, !value && s.empty, className)}
      >
        {children}
      </span>
    );
  }
);

Icon.displayName = DISPLAY_NAME;
