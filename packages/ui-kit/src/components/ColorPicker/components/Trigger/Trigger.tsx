import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { KeyboardKey } from '@ui-kit/lib/keyboard';
import { mergeRefs } from '@ui-kit/lib/utils';

import { usePickerPopup } from '../../ColorPicker.context';
import { isEditable } from '../../inputModality';
import type { ColorPickerTriggerProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

export const Trigger = forwardRef<HTMLButtonElement, ColorPickerTriggerProps>(
  ({ asChild, onClick, onKeyDown, className, ...rest }, ref) => {
    const { setAnchor, open, requestOpen, panelId } = usePickerPopup(
      'ColorPicker.Trigger'
    );
    const Component = asChild ? Slot : 'button';

    return (
      <Component
        {...rest}
        /**
         * A child can be a field, which keeps its own type.
         */
        type={asChild ? undefined : 'button'}
        ref={mergeRefs<HTMLButtonElement>(setAnchor, ref)}
        className={cx(s.trigger, className)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event);

          const { isComposing, keyCode } = event.nativeEvent;

          /**
           * Safari confirms a composition with keyCode 229 and isComposing false.
           */
          if (event.defaultPrevented || isComposing || keyCode === 229) {
            return;
          }

          if (event.altKey && event.key === KeyboardKey.ARROW_DOWN && !open) {
            event.preventDefault();
            requestOpen(true);
          }

          /**
           * A click on an editable trigger keeps the focus in it, so Popup
           * does not receive this Escape.
           */
          if (
            event.key === KeyboardKey.ESCAPE &&
            open &&
            isEditable(event.currentTarget)
          ) {
            event.preventDefault();
            requestOpen(false);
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
      />
    );
  }
);
Trigger.displayName = 'ColorPicker.Trigger';
