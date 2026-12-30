import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { ERROR_DISPLAY_NAME } from '../../Suggest.parts';

import { type ErrorProps } from './Error.props';
import { type SuggestErrorThemeType } from './Error.themes';

import s from './SuggestError.module.css';

type D = HTMLDivElement;

export const SuggestError = forwardRef<D, ErrorProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  const themeClassName = useThemeClassName<SuggestErrorThemeType>(theme);

  return (
    <div
      {...rest}
      ref={ref}
      role="alert"
      className={cx(s.error, themeClassName, className)}
    >
      <span className={s.text}>{children}</span>
    </div>
  );
});

SuggestError.displayName = ERROR_DISPLAY_NAME;
