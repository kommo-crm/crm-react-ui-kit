import { ReactNode } from 'react';

import { DropdownListProps as BaseListProps } from '@ui-kit/components/DropdownList';

export type ListPortalProps = {
  /**
   * Direct `Select.Item` children or parts such as `Select.Search`
   * and `Select.Options`.
   */
  children: ReactNode;
  /**
   * The container in which to define the List.
   */
  container?: Element | DocumentFragment | null;
};

export type ListProps = BaseListProps &
  ListPortalProps & {
    /**
     * Custom CSS class on the dropdown. With `Select.Options`, the class
     * styles the popup and the ref points to the options' `ul`.
     */
    className?: string;
  };
