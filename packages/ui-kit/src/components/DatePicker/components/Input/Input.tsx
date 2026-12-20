import React, { forwardRef, type ComponentPropsWithoutRef } from 'react';
import cx from 'classnames';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';

import s from './DatePickerInput.module.css';

export type DatePickerInputProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children' | 'value' | 'defaultValue' | 'onChange'
>;

const DISPLAY_NAME = 'DatePicker.Input';

/**
 * className styles the wrapper. The ref and native attributes target the input.
 */
export const Input = forwardRef<HTMLInputElement, DatePickerInputProps>(
  ({ className, onKeyDown, ...props }, ref) => {
    const { text, setText, applyText } = useDatePicker(DISPLAY_NAME);

    return (
      <div className={cx(s.input_wrapper, !text && s.empty, className)}>
        <CalendarIcon className={s.icon} aria-hidden="true" />
        <input
          {...props}
          ref={ref}
          className={s.input}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            onKeyDown?.(e);

            if (e.defaultPrevented) {
              return;
            }

            if (e.key === 'Enter') {
              e.preventDefault();
              applyText();
            }

            if (e.key === 'Escape') {
              setText(null);
            }
          }}
        />
      </div>
    );
  }
);
Input.displayName = DISPLAY_NAME;
