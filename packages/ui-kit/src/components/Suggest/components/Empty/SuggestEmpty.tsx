import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import { EMPTY_DISPLAY_NAME } from '../../Suggest.parts';

import { type EmptyProps } from './Empty.props';
import { type SuggestEmptyThemeType } from './Empty.themes';

import s from './SuggestEmpty.module.css';

type D = HTMLDivElement;

export const SuggestEmpty = forwardRef<D, EmptyProps>((props, ref) => {
  const { theme, className, children, ...rest } = props;

  const themeClassName = useThemeClassName<SuggestEmptyThemeType>(theme);

  return (
    <div
      {...rest}
      ref={ref}
      role="status"
      className={cx(s.empty, themeClassName, className)}
    >
      <span className={s.text}>{children}</span>
    </div>
  );
});

SuggestEmpty.displayName = EMPTY_DISPLAY_NAME;
