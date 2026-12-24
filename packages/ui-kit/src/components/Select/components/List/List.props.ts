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

export type ListProps = Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect' | 'children'
> &
  Omit<ListPortalProps, 'children'> & {
    /**
     * Items of the list and an optional `Select.ListFooter`.
     * Every child except `Select.ListFooter` is an item:
     * the `index` of an item counts only the items.
     */
    children: ReactNode;
    /**
     * Object with CSS theme properties.
     */
    theme: DropdownListThemeType;
    /**
     * Custom CSS class for component.
     */
    className?: string;
    /**
     * The elements used as the collision boundary.
     * By default these are the clipping ancestors of the list
     * (the ones that scroll or hide the overflow) and the viewport.
     * The provided elements replace the ancestors but are still
     * checked together with the viewport, e.g. the scrollable body of a modal.
     */
    collisionBoundary?: CollisionBoundary;
    /**
     * When true, flips the list above the Select if it does not fit below.
     * Turn it off when the list is placed inside a custom container
     * that cannot flip.
     * @default true
     */
    avoidCollisions?: boolean;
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
