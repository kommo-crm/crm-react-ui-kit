import React, { forwardRef } from 'react';
import cx from 'classnames';

import type { IconProps } from './Icon.props';

import s from './ForkGroupIcon.module.css';

export const Icon = forwardRef<HTMLSpanElement, IconProps>(
  ({ className, ...rest }, ref) => (
    <span
      {...rest}
      aria-hidden="true"
      ref={ref}
      className={cx(s.icon, className)}
    />
  )
);

Icon.displayName = 'ForkGroup.Icon';
