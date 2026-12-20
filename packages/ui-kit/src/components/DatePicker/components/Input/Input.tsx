import React, { forwardRef, type ComponentPropsWithoutRef } from 'react';
import cx from 'classnames';

import { mergeRefs } from '@ui-kit/lib/utils';

import { useDatePicker } from '../../DatePicker.context';

import CalendarIcon from './CalendarIcon.svg';

import s from './DatePickerInput.module.css';

export type DatePickerInputProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'children' | 'value' | 'defaultValue' | 'onChange'
>;

const DISPLAY_NAME = 'DatePicker.Input';

/**
 * className styles the wrapper. The ref and native attributes target the input.
 */
export const Input = forwardRef<HTMLInputElement, DatePickerInputProps>(
  ({ className, onClick, onKeyDown, ...props }, ref) => {
    const { text, setText, applyText, popup } = useDatePicker(DISPLAY_NAME);

    const popupId = popup.id ?? undefined;

    return (
      <div
        ref={popup.setAnchor}
        className={cx(s.input_wrapper, !text && s.empty, className)}
      >
        {popupId ? (
          <button
            type="button"
            className={s.toggle}
            aria-label="Toggle calendar"
            aria-haspopup="dialog"
            aria-expanded={popup.open}
            aria-controls={popup.open ? popupId : undefined}
            disabled={props.disabled}
            onClick={() => popup.request(!popup.open, true)}
          >
            <CalendarIcon className={s.icon} aria-hidden="true" />
          </button>
        ) : (
          <CalendarIcon className={s.icon} aria-hidden="true" />
        )}
        <input
          {...props}
          ref={mergeRefs(popup.input, ref)}
          onClick={(e) => {
            onClick?.(e);

            if (!e.defaultPrevented) {
              popup.request(true);
            }
          }}
          className={s.input}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            onKeyDown?.(e);

            if (e.defaultPrevented) {
              return;
            }

            if (e.altKey && e.key === 'ArrowDown' && popupId) {
              e.preventDefault();
              popup.request(true, true);
            }

            if (e.key === 'Enter') {
              e.preventDefault();
              applyText();
              popup.request(false, true);
            }

            if (e.key === 'Escape') {
              setText(null);
            }
          }}
        />
      </div>
    );
  }
);
Input.displayName = DISPLAY_NAME;
