import React, { forwardRef, useLayoutEffect } from 'react';
import cx from 'classnames';

import { Popup } from '@ui-kit/components/Popup';
import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import {
  PickerContentProvider,
  usePickerPopup,
} from '../../ColorPicker.context';
import type { ColorPickerContentProps } from '../../ColorPicker.props';

import s from '../../ColorPicker.styles';

export const Content = forwardRef<HTMLDivElement, ColorPickerContentProps>(
  (
    {
      children,
      theme,
      side = 'bottom',
      align = 'center',
      id,
      className,
      ...rest
    },
    ref
  ) => {
    const { anchor, open, requestOpen, panelId, setContentId } = usePickerPopup(
      'ColorPicker.Content'
    );
    const themeClassName = useThemeClassName(theme);

    useLayoutEffect(() => {
      setContentId(id);

      return () => setContentId(undefined);
    }, [id, setContentId]);

    return (
      <Popup
        role="dialog"
        aria-label="Color picker"
        {...rest}
        ref={ref}
        id={id ?? panelId}
        anchor={anchor}
        isOpen={open}
        onRequestClose={() => requestOpen(false)}
        side={side}
        align={align}
        gap={0}
        className={cx(s.content, themeClassName, className)}
      >
        <div className={s.arrowStrip} aria-hidden="true">
          <svg
            className={s.arrow}
            viewBox="-1 -1 22 12"
            preserveAspectRatio="none"
          >
            <path d="M0 10 L10 0 L20 10 Z" strokeLinejoin="round" />
          </svg>
        </div>
        <div className={s.body}>
          <PickerContentProvider inContent>{children}</PickerContentProvider>
        </div>
      </Popup>
    );
  }
);
Content.displayName = 'ColorPicker.Content';
