import React, { forwardRef } from 'react';
import cx from 'classnames';

import SearchIcon from '@ui-kit/icons/search.svg';

import { SEARCH_DISPLAY_NAMES } from '../../Search.constants';

import { type IconProps } from './Icon.props';

import s from './SearchIcon.module.css';

type El = HTMLSpanElement;

export const Icon = forwardRef<El, IconProps>((props, ref) => {
  const { className, children, ...rest } = props;

  return (
    <span
      ref={ref}
      className={cx(s.search_icon, className)}
      {...rest}
      aria-hidden="true"
    >
      {children ?? <SearchIcon />}
    </span>
  );
});

Icon.displayName = SEARCH_DISPLAY_NAMES.icon;
