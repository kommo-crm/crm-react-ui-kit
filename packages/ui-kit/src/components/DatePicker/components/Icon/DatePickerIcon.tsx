import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';
import type { DatePickerIconProps } from './Icon.props';

import s from './DatePickerIcon.module.css';

const DISPLAY_NAME = 'DatePicker.Icon';

export const Icon = forwardRef<HTMLSpanElement, DatePickerIconProps>(
  (
    {
      children = <CalendarIcon focusable="false" />,
      theme,
      className,
      ...props
    },
    ref
  ) => {
    const { value } = useDatePicker(DISPLAY_NAME);
    const themeClassName = useThemeClassName(theme);

    return (
      <span
        aria-hidden="true"
        {...props}
        ref={ref}
        className={cx(s.icon, !value && s.empty, themeClassName, className)}
      >
        {children}
      </span>
    );
  }
);

Icon.displayName = DISPLAY_NAME;
