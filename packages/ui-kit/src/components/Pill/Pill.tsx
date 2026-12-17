import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type PillProps } from './Pill.props';
import { type PillThemeType } from './Pill.themes';

import s from './Pill.module.css';

/** Returns the text of `children`, `undefined` when it is empty or has elements. */
const getPlainText = (children: React.ReactNode) => {
  const nodes = React.Children.toArray(children);

  if (nodes.some((node) => typeof node === 'object')) {
    return undefined;
  }

  return nodes.join('') || undefined;
};

/**
 * Compact label with one selected value.
 */
export const Pill = forwardRef<HTMLSpanElement, PillProps>((props, ref) => {
  const {
    theme,
    size = 'm',
    children,
    backgroundColor,
    borderColor,
    textColor,
    isFocused = false,
    isInvalid = false,
    isDisabled = false,
    title = getPlainText(children),
    className,
    style,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<PillThemeType>(theme);

  const rootStyle = {
    '--crm-ui-kit-pill-value-background-color': backgroundColor,
    '--crm-ui-kit-pill-border-color': borderColor,
    '--crm-ui-kit-pill-color': textColor,
    ...style,
  } as React.CSSProperties;

  return (
    <span
      ref={ref}
      title={title}
      className={cx(s.pill, themeClassName, className, {
        [s.s]: size === 's',
        [s.m]: size === 'm',
        [s.invalid]: isInvalid,
        [s.focused]: isFocused,
        [s.disabled]: isDisabled,
      })}
      style={rootStyle}
      {...rest}
    >
      <span className={s.label}>{children}</span>
    </span>
  );
});

Pill.displayName = 'Pill';
