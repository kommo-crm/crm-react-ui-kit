import React, { forwardRef, useId, useLayoutEffect, useMemo } from 'react';
import cx from 'classnames';

import { Popup } from '@ui-kit/components/Popup';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InDatePickerContent, useDatePicker } from '../../DatePicker.context';

import type { DatePickerContentProps } from './Content.props';

import s from './DatePickerContent.module.css';

export const Content = forwardRef<HTMLDivElement, DatePickerContentProps>(
  (
    {
      children,
      theme,
      className,
      id,
      onClickCapture,
      onKeyDown,
      'aria-label': ariaLabel = 'Calendar',
      ...props
    },
    ref
  ) => {
    const { popup } = useDatePicker('DatePicker.Content');
    const { anchor, open, request, setId, setSurface, markInside, leaveByTab } =
      popup;
    const themeClassName = useThemeClassName(theme);
    const defaultId = useId();
    const mergedRef = useMemo(
      () => mergeRefs<HTMLDivElement>(setSurface, ref),
      [setSurface, ref]
    );

    useLayoutEffect(() => {
      setId(id ?? defaultId);

      return () => setId(null);
    }, [setId, id, defaultId]);

    return (
      <Popup
        role="dialog"
        {...props}
        aria-label={ariaLabel}
        id={id ?? defaultId}
        ref={mergedRef}
        anchor={anchor}
        isOpen={open}
        onRequestClose={(reason) => request(false, reason === 'escape')}
        onClickCapture={(event) => {
          onClickCapture?.(event);
          markInside();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          markInside();
          leaveByTab(event);
        }}
        overflowBehavior="scroll"
        className={cx(s.content, themeClassName, className)}
      >
        <InDatePickerContent.Provider value>
          {children}
        </InDatePickerContent.Provider>
      </Popup>
    );
  }
);
Content.displayName = 'DatePicker.Content';
