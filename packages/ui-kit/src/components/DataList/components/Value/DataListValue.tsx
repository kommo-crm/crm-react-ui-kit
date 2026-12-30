import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { type ValueProps } from './Value.props';

import s from './DataListValue.module.css';

type El = HTMLElement;

const DISPLAY_NAME = 'DataList.Value';

export const Value = forwardRef<El, ValueProps>((props, ref) => {
  const { className, asChild = false, children, ...rest } = props;

  const Component = asChild ? Slot : 'dd';

  return (
    <Component ref={ref} className={cx(s.value, className)} {...rest}>
      {children}
    </Component>
  );
});

Value.displayName = DISPLAY_NAME;
