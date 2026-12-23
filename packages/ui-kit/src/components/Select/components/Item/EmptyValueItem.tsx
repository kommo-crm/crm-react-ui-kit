import React, { forwardRef } from 'react';
import cx from 'classnames';

import { Item } from './Item';
import { type EmptyValueItemProps } from './Item.props';

import s from './EmptyValueItem.module.css';

/**
 * Selectable empty value with grey text. Select.Options omits this direct
 * child while the query is not empty, so it is excluded from filtering,
 * navigation and result counts.
 */
export const EmptyValueItem = forwardRef<HTMLLIElement, EmptyValueItemProps>(
  (props, ref) => {
    const { className, ...rest } = props;

    return (
      <Item {...rest} ref={ref} className={cx(s.empty_value_item, className)} />
    );
  }
);

EmptyValueItem.displayName = 'Select.EmptyValueItem';
