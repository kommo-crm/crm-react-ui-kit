import React, { forwardRef, useMemo, useRef } from 'react';
import { Slot } from '@radix-ui/react-slot';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useDatePicker } from '../../DatePicker.context';

import type { DatePickerTriggerProps } from './Trigger.props';

export const Trigger = forwardRef<HTMLButtonElement, DatePickerTriggerProps>(
  ({ asChild, onClick, onKeyDown, onKeyPress, ...props }, ref) => {
    const { popup } = useDatePicker('DatePicker.Trigger');
    const { setAnchor } = popup;
    const mergedRef = useMemo(
      () => mergeRefs<HTMLButtonElement>(ref, setAnchor),
      [ref, setAnchor]
    );
    const Component = asChild ? Slot : 'button';
    const isEnterOwn = useRef(false);

    return (
      <Component
        {...props}
        type="button"
        ref={mergedRef}
        aria-haspopup="dialog"
        aria-expanded={popup.open}
        aria-controls={popup.open ? (popup.id ?? undefined) : undefined}
        onClick={(event) => {
          onClick?.(event);

          if (!event.defaultPrevented) {
            popup.request(!popup.open, true);
          }
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          isEnterOwn.current =
            event.key === KeyboardKey.ENTER &&
            !event.repeat &&
            !event.defaultPrevented;

          if (
            !event.defaultPrevented &&
            event.repeat &&
            event.key === KeyboardKey.ENTER
          ) {
            /**
             * Ignores auto-repeat of the Enter that selected a day and moved
             * focus back here: it would open the popup again.
             */
            event.preventDefault();

            return;
          }

          if (
            !event.defaultPrevented &&
            event.altKey &&
            event.key === KeyboardKey.ARROW_DOWN
          ) {
            event.preventDefault();
            popup.request(true, true);
          }
        }}
        onKeyPress={(event) => {
          onKeyPress?.(event);

          /**
           * A control of the popup can close it on the keydown of Enter. Focus
           * is back here by the keypress, which would open the popup again.
           */
          if (event.key === KeyboardKey.ENTER && !isEnterOwn.current) {
            event.preventDefault();
          }

          isEnterOwn.current = false;
        }}
      />
    );
  }
);
Trigger.displayName = 'DatePicker.Trigger';
