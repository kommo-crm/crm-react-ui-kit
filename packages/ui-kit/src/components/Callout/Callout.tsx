import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import CloseIcon from '@ui-kit/icons/close.svg';

import { omit } from '@ui-kit/utils';

import { Button } from '../Button';

import { type CalloutProps } from './Callout.props';
import {
  type CalloutThemeType,
  CalloutCloseButtonTheme,
} from './Callout.themes';

import s from './Callout.module.css';

type D = HTMLDivElement;

type CalloutThemeStyles = Omit<CalloutThemeType, 'Icon'>;

/**
 * CSS properties of each theme object, without its icon.
 * `useThemeClassName` adds a `<style>` for every new object, so the same
 * theme has to give the same object in every callout.
 */
const themeStylesCache = new WeakMap<CalloutThemeType, CalloutThemeStyles>();

const getThemeStyles = (theme: CalloutThemeType) => {
  let styles = themeStylesCache.get(theme);

  if (!styles) {
    /**
     * Leave out keys set to `undefined`: `useThemeClassName` would write the
     * word `undefined` as the value, and the fallback of `var()` would not apply.
     */
    styles = Object.fromEntries(
      Object.entries(omit(theme, ['Icon'])).filter(
        ([, value]) => value !== undefined
      )
    ) as CalloutThemeStyles;
    themeStylesCache.set(theme, styles);
  }

  return styles;
};

export const Callout = forwardRef<D, CalloutProps>((props, ref) => {
  const {
    className = '',
    isIconAvailable = true,
    theme,
    children,
    onClose,
    ...rest
  } = props;

  const { Icon } = theme;

  const themeClassName = useThemeClassName<CalloutThemeStyles>(
    getThemeStyles(theme)
  );

  return (
    <div
      ref={ref}
      className={cx(s.wrapper, themeClassName, className)}
      {...rest}
    >
      {isIconAvailable && <Icon className={cx(s.icon)} />}

      <div className={cx(s.content, { [s.contentWithClose]: onClose })}>
        {children}
      </div>

      {onClose && (
        <Button
          theme={CalloutCloseButtonTheme}
          className={s.closeButton}
          onClick={onClose}
        >
          <CloseIcon />
        </Button>
      )}
    </div>
  );
});

Callout.displayName = 'Callout';
