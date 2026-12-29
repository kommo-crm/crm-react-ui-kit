import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import SearchIcon from '@ui-kit/icons/search.svg';

import { SEARCH_DISPLAY_NAMES } from '../../Search.constants';

import { type IconProps } from './Icon.props';
import { type SearchIconThemeType } from './Icon.themes';

import s from './SearchIcon.module.css';

type El = HTMLSpanElement;

export const Icon = forwardRef<El, IconProps>((props, ref) => {
  const { className, theme, children, ...rest } = props;

  const themeClassName = useThemeClassName<SearchIconThemeType>(theme);

  return (
    <span
      ref={ref}
      className={cx(s.search_icon, themeClassName, className)}
      {...rest}
      aria-hidden="true"
    >
      {children ?? <SearchIcon />}
    </span>
  );
});

Icon.displayName = SEARCH_DISPLAY_NAMES.icon;
