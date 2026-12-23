import React, {
  forwardRef,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { ButtonValueId, useDatePicker } from '../../DatePicker.context';

import type { DatePickerButtonProps } from './Button.props';

import s from './DatePickerButton.module.css';

const DISPLAY_NAME = 'DatePicker.Button';

export const Button = forwardRef<HTMLButtonElement, DatePickerButtonProps>(
  ({ children, className, 'aria-describedby': describedBy, ...props }, ref) => {
    const { value } = useDatePicker(DISPLAY_NAME);
    const valueId = useId();
    const button = useRef<HTMLButtonElement>(null);
    const mergedRef = useMemo(() => mergeRefs(button, ref), [ref]);
    const [hasLabel, setHasLabel] = useState(false);

    /**
     * `props` is a new object on every render, so the field also finds a label
     * that its parent renders later.
     */
    useLayoutEffect(() => {
      setHasLabel(!!button.current?.labels?.length);
    }, [props]);

    /**
     * An aria-label, aria-labelledby or label element replaces the visible
     * date in the name, so the date goes to the description. Without them the
     * visible date names the field, and a description would repeat it.
     */
    const describe =
      !!value &&
      (hasLabel || !!(props['aria-label'] || props['aria-labelledby']));

    return (
      <button
        {...props}
        ref={mergedRef}
        type="button"
        className={cx(s.button, className)}
        aria-describedby={
          [describedBy, describe && valueId].filter(Boolean).join(' ') ||
          undefined
        }
      >
        <ButtonValueId.Provider value={valueId}>
          {children}
        </ButtonValueId.Provider>
      </button>
    );
  }
);

Button.displayName = DISPLAY_NAME;
