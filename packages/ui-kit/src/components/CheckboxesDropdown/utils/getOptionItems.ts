import React, { type ReactNode } from 'react';

import { type SelectItem } from '@ui-kit/components/Select/Select.types';
import { isOption } from '@ui-kit/components/Select/utils/isOption';

export interface OptionTree {
  /**
   * Options of the tree in their order.
   */
  items: SelectItem[];
  /**
   * Flag, the options are the whole list: the options part has no
   * `onLoadMore` and the search part does not pass `filter={null}`.
   * Otherwise more options may exist outside the tree.
   */
  isComplete: boolean;
}

interface PartTypes {
  /**
   * Component of the list part.
   */
  list: unknown;
  /**
   * Component of the search part.
   */
  search: unknown;
  /**
   * Component of the options part.
   */
  options: unknown;
}

type PartProps = {
  children?: ReactNode;
  filter?: unknown;
  onLoadMore?: unknown;
};

/**
 * Returns the options of the tree without mounting it: direct children with
 * the prop `item` of the options part, which is a direct child of the list
 * part, which is a direct child of the root. Options inside fragments
 * and wrappers are not found.
 */
export const getOptionItems = (
  children: ReactNode,
  types: PartTypes
): OptionTree => {
  const items: SelectItem[] = [];
  let isComplete = true;

  React.Children.forEach(children, (list) => {
    if (!React.isValidElement<PartProps>(list) || list.type !== types.list) {
      return;
    }

    React.Children.forEach(list.props.children, (part) => {
      if (!React.isValidElement<PartProps>(part)) {
        return;
      }

      if (part.type === types.search && part.props.filter === null) {
        isComplete = false;
      }

      if (part.type !== types.options) {
        return;
      }

      if (part.props.onLoadMore !== undefined) {
        isComplete = false;
      }

      React.Children.forEach(part.props.children, (option) => {
        if (isOption(option)) {
          items.push(option.props.item);
        }
      });
    });
  });

  return { items, isComplete };
};
