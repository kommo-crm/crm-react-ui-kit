import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type PillProps } from './Pill.props';
import { type PillThemeType } from './Pill.themes';

import s from './Pill.module.css';

/**
 * Returns the text of `children`, `undefined` when it is empty or has elements.
 */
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
    children,
    isInvalid = false,
    isDisabled = false,
    title = getPlainText(children),
    className,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<PillThemeType>(theme);

  return (
    <span
      ref={ref}
      title={title}
      className={cx(s.pill, themeClassName, className, {
        [s.invalid]: isInvalid,
        [s.disabled]: isDisabled,
      })}
      {...rest}
    >
      <span className={s.label}>{children}</span>
    </span>
  );
});

Pill.displayName = 'Pill';
