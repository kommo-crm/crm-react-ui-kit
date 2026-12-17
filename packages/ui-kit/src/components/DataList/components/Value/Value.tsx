import React, { forwardRef } from 'react';
import cx from 'classnames';

import { type ValueProps } from './Value.props';

import s from './Value.module.css';

type El = HTMLElement;

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { className, children, ...rest } = props;

  return (
    <dd ref={ref} className={cx(s.value, className)} {...rest}>
      {children}
    </dd>
  );
});

Value.displayName = 'DataList.Value';
