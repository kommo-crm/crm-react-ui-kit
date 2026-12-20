import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  type ComponentPropsWithoutRef,
} from 'react';
import cx from 'classnames';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';
import { formatSelection, type DatePickerMask } from './formatSelection';

import s from './DatePickerInput.module.css';

export type { DatePickerMask } from './formatSelection';

export interface DatePickerInputProps
  extends Omit<
    ComponentPropsWithoutRef<'button'>,
    'type' | 'value' | 'defaultValue' | 'onChange'
  > {
  /**
   * Format used for each confirmed date.
   * @default 'DD.MM.YYYY'
   */
  mask?: DatePickerMask;
}

const DisplayValue = createContext('');

export function Icon() {
  return (
    <CalendarIcon className={s.icon} aria-hidden="true" focusable="false" />
  );
}

export function Value() {
  const text = useContext(DisplayValue);

  return <span className={s.input}>{text}</span>;
}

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

    return (
      <button
        {...props}
        ref={ref}
        type="button"
        className={cx(s.input_wrapper, !value && s.empty, className)}
        aria-describedby={
          [describedBy, text && descriptionId].filter(Boolean).join(' ') ||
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
        {text && (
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
