import React, { forwardRef } from 'react';
import { Slot } from '@radix-ui/react-slot';
import cx from 'classnames';

import { type ItemProps } from './Item.props';

import s from './Item.module.css';

type El = HTMLDivElement;

export const Item = forwardRef<El, ItemProps>((props, ref) => {
  const {
    className,
    isDisabled = false,
    asChild = false,
    children,
    ...rest
  } = props;

  const Component = asChild ? Slot : 'div';

  return (
    <Component
      ref={ref}
      className={cx(s.item, className)}
      data-disabled={isDisabled ? '' : undefined}
      {...rest}
    >
      {children}
    </Component>
  );
});

Item.displayName = 'DataList.Item';
