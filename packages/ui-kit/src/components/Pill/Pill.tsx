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
 * Returns the color props as variables of the theme, skipping empty ones.
 * A variable keeps `:focus` and `.invalid` stronger: an inline `border-color`
 * would hide the border of the state.
 */
const getColorStyle = (
  colors: Partial<Record<keyof PillThemeType, string>>
) => {
  const style: Record<string, string> = {};

  Object.entries(colors).forEach(([key, value]) => {
    if (value) {
      style[key] = value;
    }
  });

  return style as React.CSSProperties;
};

/**
 * Compact label with one selected value.
 */
export const Pill = forwardRef<HTMLElement, PillProps>((props, ref) => {
  const {
    as: Tag = 'span',
    theme,
    children,
    backgroundColor,
    color,
    borderColor,
    isInvalid = false,
    isDisabled = false,
    title = getPlainText(children),
    className,
    style,
    ...rest
  } = props;

  const themeClassName = useThemeClassName<PillThemeType>(theme);

  const rootStyle: React.CSSProperties = {
    ...getColorStyle({
      '--crm-ui-kit-pill-background-color': backgroundColor,
      '--crm-ui-kit-pill-color': color,
      '--crm-ui-kit-pill-border-color': borderColor,
    }),
    ...style,
  };

  const isButton = Tag === 'button';

  return (
    <Tag
      ref={ref as React.Ref<HTMLButtonElement & HTMLSpanElement>}
      type={isButton ? 'button' : undefined}
      title={title}
      className={cx(s.pill, themeClassName, className, {
        [s.button]: isButton,
        [s.tinted]: Boolean(backgroundColor),
        [s.invalid]: isInvalid,
        [s.disabled]: isDisabled,
      })}
      style={rootStyle}
      {...rest}
      disabled={isButton ? isDisabled : undefined}
    >
      <span className={s.label}>{children}</span>
    </Tag>
  );
});

Pill.displayName = 'Pill';
