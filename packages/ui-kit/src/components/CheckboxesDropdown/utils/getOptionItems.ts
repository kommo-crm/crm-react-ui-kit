import React, { type ReactNode } from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';
import { isOption } from '@ui-kit/components/Select/utils/isOption';

/**
 * Returns the options of the tree without mounting it: direct children with
 * the prop `item` of the options part, which is a direct child of the list
 * part, which is a direct child of the root. Options inside fragments
 * and wrappers are not found.
 */
export const getOptionItems = (
  children: ReactNode,
  listType: unknown,
  optionsType: unknown
): SelectItem[] => {
  const items: SelectItem[] = [];

  React.Children.forEach(children, (list) => {
    if (!React.isValidElement<{ children?: ReactNode }>(list)) {
      return;
    }

    if (list.type !== listType) {
      return;
    }

    React.Children.forEach(list.props.children, (options) => {
      if (
        !React.isValidElement<{ children?: ReactNode }>(options) ||
        options.type !== optionsType
      ) {
        return;
      }

      React.Children.forEach(options.props.children, (option) => {
        if (isOption(option)) {
          items.push(option.props.item);
        }
      });
    });
  });

  return items;
};
