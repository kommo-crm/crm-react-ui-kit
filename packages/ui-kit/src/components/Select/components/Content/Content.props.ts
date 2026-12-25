import { type ForwardedRef, type ReactNode } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

import { type ListPortalProps } from '../List/List.props';

export type ContentProps = Pick<ListPortalProps, 'container'> & {
  /**
   * Object with CSS theme properties of the list box.
   */
  theme: DropdownListThemeType;
  /**
   * Parts of the list box, including `Select.Search` and `Select.Options`.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the list box: the element with the border
   * and the theme.
   */
  className?: string;
  /**
   * Ref of `Select.List` that receives the options' `ul`.
   */
  optionsRef: ForwardedRef<HTMLUListElement>;
};
