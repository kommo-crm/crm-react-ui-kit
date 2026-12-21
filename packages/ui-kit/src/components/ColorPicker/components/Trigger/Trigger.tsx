import React, { forwardRef, useMemo } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { usePicker } from '../../ColorPicker.context';
import type { ColorPickerTriggerProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

export const Trigger = forwardRef<HTMLElement, ColorPickerTriggerProps>(
  ({ children, onClick, onKeyDown, className, ...rest }, ref) => {
    const { setAnchor, open, requestOpen, panelId, pointerOpening } = usePicker(
      'ColorPicker.Trigger'
    );
    const triggerRef = useMemo(
      () => mergeRefs<HTMLElement>(setAnchor, ref),
      [setAnchor, ref]
    );

    return (
      <Slot
        {...rest}
        ref={triggerRef}
        className={cx(s.trigger, className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);

          if (
            !event.defaultPrevented &&
            !event.nativeEvent.isComposing &&
            event.altKey &&
            event.key === 'ArrowDown' &&
            !open
          ) {
            event.preventDefault();
            pointerOpening.current = false;
            requestOpen(true);
          }
        }}
        onClick={(event) => {
          onClick?.(event);

          if (
            event.defaultPrevented ||
            (open && event.currentTarget.matches(':read-write'))
          ) {
            return;
          }

          pointerOpening.current = event.detail > 0;
          requestOpen(!open);
        }}
      >
        {children}
      </Slot>
    );
  }
);
Trigger.displayName = 'ColorPicker.Trigger';
