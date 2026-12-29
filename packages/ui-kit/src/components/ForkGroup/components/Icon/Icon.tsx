import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import type { IconProps } from './Icon.props';

import s from './ForkGroupIcon.module.css';

export const Icon = forwardRef<HTMLSpanElement, IconProps>(
  ({ theme, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);

    return (
      <span
        {...rest}
        aria-hidden="true"
        ref={ref}
        className={cx(s.icon, themeClassName, className)}
      />
    );
  }
);

Icon.displayName = 'ForkGroup.Icon';
