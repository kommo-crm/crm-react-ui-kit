import { HTMLAttributes, ReactElement, ReactNode } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

import { type CollisionBoundary } from './hooks';

export type ListPortalProps = {
  /**
   * Select List.
   */
  children: ReactElement;
  /**
   * The container in which to define the List.
   */
  container?: Element | DocumentFragment | null;
};

/**
 * Props of `Select.List`. The list renders a box with the border and the
 * theme; inside it the options scroll in a `ul`, the footer stays under them.
 * `className` goes to the box, `ref` goes to the `ul` with the options.
 */
export type ListProps = Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect' | 'children'
> &
  Omit<ListPortalProps, 'children'> & {
    /**
     * Options of the list, each one a `Select.Item`.
     * The index of an option is its position among the children.
     */
    children: ReactNode;
    /**
     * Object with CSS theme properties.
     */
    theme: DropdownListThemeType;
    /**
     * Content under the options, e.g. a form for a custom value.
     * It does not scroll with the options, and the keyboard skips it.
     * Clicks inside it, including its popups, keep the list open.
     */
    footer?: ReactNode;
    /**
     * Custom CSS class of the list box: the element with the border and
     * the theme that holds the options and the footer.
     */
    className?: string;
    /**
     * Elements the list has to fit in besides the viewport,
     * e.g. the scrollable body of a modal.
     * By default these are the ancestors of the list that clip it.
     */
    collisionBoundary?: CollisionBoundary;
    /**
     * Opens the list above the Select when it does not fit below
     * and fits above. Turn it off when the list is placed in a container
     * of its own that cannot show it above.
     * @default true
     */
    avoidCollisions?: boolean;
    // @uikit-v2 Issue: #<number>
    /**
     * @deprecated Has no effect.
     */
    itemClassName?: string;
    /**
     * @deprecated Has no effect: the list opens with the Select,
     * use `isOpen` of the Select instead.
     */
    isOpened?: boolean;
    /**
     * @deprecated Has no effect: use `onChange` of the Select instead.
     */
    onSelect?: (index: number) => void;
    /**
     * @deprecated Has no effect: use `onOpenChange` of the Select instead.
     */
    onToggle?: (toggle: boolean) => void;
    /**
     * @deprecated Has no effect.
     */
    onHoveredIndexChange?: (index: number) => void;
    /**
     * @deprecated Has no effect.
     */
    hoveredIndex?: number;
  };
