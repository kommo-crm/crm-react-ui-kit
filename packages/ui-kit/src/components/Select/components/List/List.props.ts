import { HTMLAttributes, ReactElement } from 'react';

import { DropdownListProps as BaseListProps } from '@ui-kit/components/DropdownList';

export type ListPortalProps = {
  /**
   * Select List.
   */
  children: ReactElement | JSX.Element[];
  /**
   * The container in which to define the List.
   */
  container?: Element | DocumentFragment | null;
};

/**
 * `Select.List` does not pass `onScroll` down, so its type stays the one of
 * the `ul` that receives `ref`.
 */
export type ListProps = Omit<BaseListProps, 'onScroll'> &
  Pick<HTMLAttributes<HTMLUListElement>, 'onScroll'> &
  ListPortalProps;
