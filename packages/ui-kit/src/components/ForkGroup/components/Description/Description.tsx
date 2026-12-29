import React, { forwardRef } from 'react';
import cx from 'classnames';

import { useThemeClassName } from '@ui-kit/hooks/useThemeClassName';

import type { DescriptionProps } from './Description.props';

import s from './ForkGroupDescription.module.css';

export const Description = forwardRef<HTMLSpanElement, DescriptionProps>(
  ({ theme, className, ...rest }, ref) => {
    const themeClassName = useThemeClassName(theme);

    return (
      <span
        {...rest}
        ref={ref}
        className={cx(s.description, themeClassName, className)}
      />
    );
  }
);

Description.displayName = 'ForkGroup.Description';
