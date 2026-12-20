import { type ComponentPropsWithoutRef, ReactElement, ReactNode } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

import { type CollisionBoundary } from '../List/hooks';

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
     * and `Select.Footer`. The search field stays above the shared scroll area.
     */
    children: ReactNode;
    /**
     * Custom CSS class of the list box: the element with the border
     * and the theme.
     */
    className?: string;
    /**
     * Elements the list box has to fit in besides the viewport, e.g. the
     * scrollable body of a modal. By default these are the ancestors
     * of the box that clip it.
     */
    collisionBoundary?: CollisionBoundary;
    /**
     * Lets the list box open above the Select. The box opens above only
     * when it fits above and not below. A box that fits on neither side
     * opens below, and the page or the parent scrolls to its rest. Turn
     * it off when the box is placed in a container of its own that cannot
     * show it above: the box then always opens below.
     *
     * @default true
     */
    avoidCollisions?: boolean;
  };
