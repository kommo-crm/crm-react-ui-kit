import { type ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';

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

/**
 * Props of `Select.Content`. `ref`, `className` and the rest of the props go
 * to the list box: the element with the border and the theme.
 */
export type ContentProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  Omit<ContentPortalProps, 'children'> & {
    /**
     * Object with CSS theme properties of the list box.
     */
    theme: DropdownListThemeType;
    /**
     * Parts of the list box from top to bottom, e.g. `Select.Viewport`
     * and `Select.Search`. Place the field above the scrollable options.
     */
    children: ReactNode;
    /**
     * Custom CSS class of the list box: the element with the border
     * and the theme.
     */
    className?: string;
  };
