import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { type PillProps } from './Pill.props';
import { type PillThemeType } from './Pill.themes';

import s from './Pill.module.css';

/**
 * Returns the text of `children` or `undefined` when it is empty or has elements.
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

  /**
   * Variables keep `:focus` and `.invalid` stronger: an inline `border-color`
   * would hide the border of the state. React skips empty values.
   */
  const rootStyle = {
    /**
     * Not a key of the theme: the background of the theme stays under the layer.
     */
    '--crm-ui-kit-pill-layer-color': backgroundColor,
    '--crm-ui-kit-pill-color': color,
    '--crm-ui-kit-pill-border-color': borderColor,
    ...style,
  } as React.CSSProperties;

  const isButton = Tag === 'button';
  const { type } = rest as React.ComponentPropsWithoutRef<'button'>;

  return (
    <Tag
      ref={ref as React.Ref<HTMLButtonElement & HTMLSpanElement>}
      title={title}
      className={cx(s.pill, themeClassName, className, {
        [s.button]: isButton,
        [s.tinted]: Boolean(backgroundColor),
        [s.invalid]: isInvalid,
        [s.disabled]: isDisabled,
      })}
      style={rootStyle}
      {...rest}
      /**
       * After `rest`: a wrapper that passes `type={undefined}` keeps the type
       * `button`, otherwise the pill would submit its form.
       */
      type={isButton ? (type ?? 'button') : undefined}
      disabled={isButton ? isDisabled : undefined}
    >
      <span className={s.label}>{children}</span>
    </Tag>
  );
});

Pill.displayName = 'Pill';
