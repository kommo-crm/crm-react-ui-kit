import React, { createContext, forwardRef, useContext, useId } from 'react';
import cx from 'classnames';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';
import { formatSelection } from './formatSelection';
import type { DatePickerInputProps } from './Input.props';

import s from './DatePickerInput.module.css';

const DisplayValue = createContext('');

const Icon = () => {
  return (
    <CalendarIcon className={s.icon} aria-hidden="true" focusable="false" />
  );
};

const Value = () => {
  const text = useContext(DisplayValue);

  return <span className={s.input}>{text}</span>;
};

const Root = forwardRef<HTMLButtonElement, DatePickerInputProps>(
  (
    {
      mask = 'DD.MM.YYYY',
      children,
      className,
      'aria-describedby': describedBy,
      ...props
    },
    ref
  ) => {
    const { value } = useDatePicker('DatePicker.Input');
    const text = formatSelection(value, mask);
    const descriptionId = useId();
    /**
     * Without an explicit name the visible date already names the field, and
     * a description would repeat it.
     */
    const describe =
      !!text && !!(props['aria-label'] || props['aria-labelledby']);

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        className={cx(s.input_wrapper, !value && s.empty, className)}
        aria-describedby={
          [describedBy, describe && descriptionId].filter(Boolean).join(' ') ||
          undefined
        }
      >
        <DisplayValue.Provider value={text}>
          {children ?? (
            <>
              <Icon />
              <Value />
            </>
          )}
        </DisplayValue.Provider>
        {describe && (
          <span hidden id={descriptionId}>
            {text}
          </span>
        )}
      </button>
    );
  }
);

Root.displayName = 'DatePicker.Input';
Icon.displayName = 'DatePicker.Input.Icon';
Value.displayName = 'DatePicker.Input.Value';
export const Input = Object.assign(Root, { Icon, Value });
