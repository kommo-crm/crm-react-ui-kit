import { type ForwardedRef, type ReactElement, type ReactNode } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

export type ContentPortalProps = {
  /**
   * The list box to render.
   */
  children: ReactElement;
  /**
   * The element the list box is rendered into through a portal. Without it
   * the box is rendered inside the Select.
   */
  container?: Element | DocumentFragment | null;
};

export type ContentProps = Omit<ContentPortalProps, 'children'> & {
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
