import React, { forwardRef, useLayoutEffect, useMemo } from 'react';
import cx from 'classnames';

import { Popup as AnchoredPopup } from '@ui-kit/components/Popup';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InDatePickerPopup, useDatePicker } from '../../DatePicker.context';

import type { DatePickerPopupProps } from './Popup.props';

import s from './DatePickerPopup.module.css';

export const Popup = forwardRef<HTMLDivElement, DatePickerPopupProps>(
  ({ children, className, id, ...props }, ref) => {
    const { popup, themeClass } = useDatePicker('DatePicker.Popup');
    const { anchor, open, request, setId, defaultId, surface } = popup;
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
        overflowBehavior="scroll"
        className={cx(s.popup, themeClass, className)}
      >
        <InDatePickerPopup.Provider value>
          {children}
        </InDatePickerPopup.Provider>
      </AnchoredPopup>
    );
  }
);
Popup.displayName = 'DatePicker.Popup';
