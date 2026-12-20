import React, {
  forwardRef,
  useLayoutEffect,
  useMemo,
  useRef,
  type ComponentPropsWithoutRef,
} from 'react';
import cx from 'classnames';

import { Portal } from '@ui-kit/components/Portal';
import { pageLayers } from '@ui-kit/lib/layers/pageLayers';
import { mergeRefs } from '@ui-kit/lib/utils';

import { InDatePickerPopup, useDatePicker } from '../../DatePicker.context';

import { usePopupPosition } from './usePopupPosition';

import s from './DatePickerPopup.module.css';

export type DatePickerPopupProps = ComponentPropsWithoutRef<'div'>;

export const Popup = forwardRef<HTMLDivElement, DatePickerPopupProps>(
  ({ children, className, style, id, ...props }, ref) => {
    const { popup, themeClass } = useDatePicker('DatePicker.Popup');
    const { anchor, open, request, setId, defaultId, surface } = popup;
    const { refs, strategy, x, y } = usePopupPosition(anchor, open);
    const mergedRef = useMemo(
      () => mergeRefs<HTMLDivElement>(surface, refs.setFloating, ref),
      [surface, refs.setFloating, ref]
    );
    const latestRequest = useRef(request);

    useLayoutEffect(() => {
      latestRequest.current = request;
    });

    useLayoutEffect(() => {
      setId(id ?? defaultId);

      return () => setId(null);
    }, [setId, id, defaultId]);

    useLayoutEffect(() => {
      if (open && anchor && surface.current) {
        return pageLayers(anchor.ownerDocument).register({
          surface: surface.current,
          trigger: anchor,
          requestClose: (reason) =>
            latestRequest.current(false, reason === 'escape'),
        });
      }
    }, [anchor, open, surface]);

    if (!open || !anchor) {
      return null;
    }

    return (
      <Portal
        container={anchor.ownerDocument.body}
        role="dialog"
        aria-label="Calendar"
        {...props}
        id={id ?? defaultId}
        ref={mergedRef}
        className={cx(s.popup, themeClass, className)}
        style={{ position: strategy, left: x, top: y, ...style }}
      >
        <InDatePickerPopup.Provider value>
          {children}
        </InDatePickerPopup.Provider>
      </Portal>
    );
  }
);
Popup.displayName = 'DatePicker.Popup';
