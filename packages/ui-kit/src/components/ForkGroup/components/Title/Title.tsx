import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import type { TitleProps } from './Title.props';

import s from './ForkGroupTitle.module.css';

export const Title = forwardRef<HTMLSpanElement, TitleProps>(
  ({ theme, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);

    return (
      <span
        {...rest}
        ref={ref}
        className={cx(s.title, themeClassName, className)}
      />
    );
  }
);

Title.displayName = 'ForkGroup.Title';
