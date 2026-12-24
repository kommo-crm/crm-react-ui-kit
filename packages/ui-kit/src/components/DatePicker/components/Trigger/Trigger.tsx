import React, { forwardRef, useMemo } from 'react';
import { Slot } from '@radix-ui/react-slot';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { useDatePicker } from '../../DatePicker.context';
import { useOwnEnter } from '../../useOwnEnter';

import type { DatePickerTriggerProps } from './Trigger.props';

export const Trigger = forwardRef<HTMLButtonElement, DatePickerTriggerProps>(
  ({ asChild, onBlur, onClick, onKeyDown, onKeyPress, ...props }, ref) => {
    const { popup } = useDatePicker('DatePicker.Trigger');
    const { setAnchor } = popup;
    const mergedRef = useMemo(
      () => mergeRefs<HTMLButtonElement>(ref, setAnchor),
      [ref, setAnchor]
    );
    const Component = asChild ? Slot : 'button';
    const enter = useOwnEnter();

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
          enter.handleKeyDown(event);

          if (
            !event.defaultPrevented &&
            event.altKey &&
            event.key === KeyboardKey.ARROW_DOWN
          ) {
            event.preventDefault();
            popup.request(true, true);
          }
        }}
        onBlur={(event) => {
          onBlur?.(event);
          enter.handleBlur();
        }}
        onKeyPress={(event) => {
          onKeyPress?.(event);
          enter.handleKeyPress(event);
        }}
      />
    );
  }
);
Trigger.displayName = 'DatePicker.Trigger';
