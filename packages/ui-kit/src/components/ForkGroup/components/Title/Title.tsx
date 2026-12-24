import React, { forwardRef } from 'react';
import cx from 'classnames';

import type { TitleProps } from './Title.props';
import { wrapText } from './Title.utils';

import s from './ForkGroupTitle.module.css';

export const Title = forwardRef<HTMLSpanElement, TitleProps>(
  ({ className, children, ...rest }, ref) => (
    <span {...rest} ref={ref} className={cx(s.title, className)}>
      <span className={s.items}>{wrapText(children)}</span>
    </span>
  )
);

Title.displayName = 'ForkGroup.Title';
