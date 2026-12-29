import React, {
  forwardRef,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { mergeRefs } from '@ui-kit/lib/utils';

import { ButtonValueId, useDatePicker } from '../../DatePicker.context';

import type { DatePickerButtonProps } from './Button.props';

import s from './DatePickerButton.module.css';

const DISPLAY_NAME = 'DatePicker.Button';

export const Button = forwardRef<HTMLButtonElement, DatePickerButtonProps>(
  (
    { children, theme, className, 'aria-describedby': describedBy, ...props },
    ref
  ) => {
    /**
     * The field takes nothing from the root, but fails outside of it like the
     * other parts.
     */
    useDatePicker(DISPLAY_NAME);

    const themeClassName = useThemeClassName(theme);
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
     * text in the name, so the text goes to the description. Without them the
     * visible text names the field, and a description would repeat it.
     */
    const describe =
      hasLabel || !!(props['aria-label'] || props['aria-labelledby']);

    return (
      <button
        {...props}
        ref={mergedRef}
        type="button"
        className={cx(s.button, themeClassName, className)}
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
