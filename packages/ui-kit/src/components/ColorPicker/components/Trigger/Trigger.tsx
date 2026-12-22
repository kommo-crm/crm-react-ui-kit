import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { usePickerPopup } from '../../ColorPicker.context';
import { isEditable } from '../../inputModality';
import type { ColorPickerTriggerProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

export const Trigger = forwardRef<HTMLElement, ColorPickerTriggerProps>(
  ({ children, onClick, onKeyDown, className, ...rest }, ref) => {
    const { setAnchor, open, requestOpen, panelId } = usePickerPopup(
      'ColorPicker.Trigger'
    );

    return (
      <Slot
        {...rest}
        ref={mergeRefs<HTMLElement>(setAnchor, ref)}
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
            event.key === KeyboardKey.ARROW_DOWN &&
            !open
          ) {
            event.preventDefault();
            requestOpen(true);
          }
        }}
        onClick={(event) => {
          onClick?.(event);

          if (
            event.defaultPrevented ||
            (open && isEditable(event.currentTarget))
          ) {
            return;
          }

          requestOpen(!open);
        }}
      >
        {children}
      </Slot>
    );
  }
);
Trigger.displayName = 'ColorPicker.Trigger';
