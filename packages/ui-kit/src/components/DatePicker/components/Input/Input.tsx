import React, {
  createContext,
  forwardRef,
  useContext,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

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
    const button = useRef<HTMLButtonElement>(null);
    const mergedRef = useMemo(() => mergeRefs(button, ref), [ref]);
    const [hasLabel, setHasLabel] = useState(false);

    useLayoutEffect(() => {
      setHasLabel(!!button.current?.labels?.length);
    }, [props.id, text]);

    /**
     * An aria-label, aria-labelledby or label element replaces the visible
     * date in the name, so the date goes to the description. Without them the
     * visible date names the field, and a description would repeat it.
     */
    const describe =
      !!text &&
      (hasLabel || !!(props['aria-label'] || props['aria-labelledby']));

    return (
      <button
        {...props}
        ref={mergedRef}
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
