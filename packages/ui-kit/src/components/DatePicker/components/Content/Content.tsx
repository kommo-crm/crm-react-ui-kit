import React, { forwardRef, useLayoutEffect, useMemo } from 'react';
import cx from 'classnames';

import { Popup as AnchoredPopup } from '@ui-kit/components/Popup';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InDatePickerContent, useDatePicker } from '../../DatePicker.context';

import type { DatePickerContentProps } from './Content.props';

import s from './DatePickerContent.module.css';

export const Content = forwardRef<HTMLDivElement, DatePickerContentProps>(
  ({ children, className, id, onKeyDown, ...props }, ref) => {
    const { popup, themeClass } = useDatePicker('DatePicker.Content');
    const { anchor, open, request, setId, defaultId, surface, leaveByTab } =
      popup;
    const mergedRef = useMemo(
      () => mergeRefs<HTMLDivElement>(surface, ref),
      [surface, ref]
    );

    useLayoutEffect(() => {
      setId(id ?? defaultId);

      return () => setId(null);
    }, [setId, id, defaultId]);

    return (
      <AnchoredPopup
        role="dialog"
        aria-label="Calendar"
        {...props}
        id={id ?? defaultId}
        ref={mergedRef}
        anchor={anchor}
        isOpen={open}
        onRequestClose={(reason) => request(false, reason === 'escape')}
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
      </AnchoredPopup>
    );
  }
);
Content.displayName = 'DatePicker.Content';
