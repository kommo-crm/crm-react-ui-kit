import React, { forwardRef } from 'react';

import { Item } from './Item';
import { type ItemProps } from './Item.props';

/**
 * Selectable empty value. Select.Options omits this direct child while a
 * query is applied so it is excluded from filtering, navigation and result
 * counts.
 */
export const EmptyValueItem = forwardRef<HTMLLIElement, ItemProps>(
  (props, ref) => <Item {...props} ref={ref} />
);

EmptyValueItem.displayName = 'Select.EmptyValueItem';
