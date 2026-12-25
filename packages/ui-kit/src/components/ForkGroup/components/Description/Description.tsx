import React, { forwardRef } from 'react';
import cx from 'classnames';

import type { DescriptionProps } from './Description.props';

import s from './ForkGroupDescription.module.css';

export const Description = forwardRef<HTMLSpanElement, DescriptionProps>(
  ({ className, ...rest }, ref) => (
    <span {...rest} ref={ref} className={cx(s.description, className)} />
  )
);

Description.displayName = 'ForkGroup.Description';
