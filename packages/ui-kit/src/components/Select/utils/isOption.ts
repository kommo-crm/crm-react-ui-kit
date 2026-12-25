import React, { type ReactElement, type ReactNode } from 'react';

import { type SelectItem } from '../Select.types';

export type OptionElement = ReactElement<{ item: SelectItem }>;

/**
 * Checks whether a child is an option: an element with the prop `item`,
 * e.g. `Select.Item` or a wrapper that takes `item`.
 */
export const isOption = (child: ReactNode): child is OptionElement => {
  return (
    React.isValidElement<{ item?: SelectItem }>(child) &&
    child.props.item !== undefined
  );
};
