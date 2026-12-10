import React, { forwardRef } from 'react';
import cx from 'classnames';

import { type ItemProps } from './Item.props';

import s from './Item.module.css';

type El = HTMLDivElement;

export const Item = forwardRef<El, ItemProps>((props, ref) => {
  const { className, isDisabled = false, children, ...rest } = props;

  return (
    <div
      ref={ref}
      className={cx(s.item, className)}
      data-disabled={isDisabled ? '' : undefined}
      {...rest}
    >
      {children}
    </div>
  );
});

Item.displayName = 'DataList.Item';
