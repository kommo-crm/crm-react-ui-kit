import React, { forwardRef } from 'react';
import cx from 'classnames';

import type { TitleProps } from './Title.props';

import s from './ForkGroupTitle.module.css';

export const Title = forwardRef<HTMLSpanElement, TitleProps>(
  ({ className, ...rest }, ref) => (
    <span
      {...rest}
      data-fork-group-title=""
      ref={ref}
      className={cx(s.title, className)}
    />
  )
);

Title.displayName = 'ForkGroup.Title';
