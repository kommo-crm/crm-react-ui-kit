import React, { forwardRef, useLayoutEffect, useMemo } from 'react';
import cx from 'classnames';

import { Popup } from '@ui-kit/components/Popup';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InDatePickerContent, useDatePicker } from '../../DatePicker.context';

import type { DatePickerContentProps } from './Content.props';

import s from './DatePickerContent.module.css';

export const Content = forwardRef<HTMLDivElement, DatePickerContentProps>(
  (
    {
      children,
      className,
      id,
      onFocus,
      onPointerDownCapture,
      onKeyDown,
      'aria-label': ariaLabel = 'Calendar',
      ...props
    },
    ref
  ) => {
    const { popup, themeClass } = useDatePicker('DatePicker.Content');
    const {
      anchor,
      open,
      request,
      setId,
      defaultId,
      setSurface,
      markInside,
      leaveByTab,
    } = popup;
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
        onFocus={(event) => {
          onFocus?.(event);
          markInside();
        }}
        onPointerDownCapture={(event) => {
          onPointerDownCapture?.(event);
          markInside();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          leaveByTab(event);
        }}
        overflowBehavior="scroll"
        className={cx(s.content, themeClass, className)}
      >
        <InDatePickerContent.Provider value>
          {children}
        </InDatePickerContent.Provider>
      </Popup>
    );
  }
);
Content.displayName = 'DatePicker.Content';
