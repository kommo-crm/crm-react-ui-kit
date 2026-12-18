import { HTMLAttributes, ReactNode } from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

import { type ContentPortalProps } from '../Content/Content.props';

type ContentPortalContainer = Omit<ContentPortalProps, 'children'>;

/**
 * Props of `Select.List`: a list box with options only. The list renders
 * a box with the border and the theme; inside it the options scroll in a `ul`.
 * `className` goes to the box, `ref` goes to the `ul` with the options.
 */
export type ListProps = Omit<
  HTMLAttributes<HTMLUListElement>,
  'onSelect' | 'children'
> &
  ContentPortalContainer & {
    /**
     * Options of the list, each one a `Select.Item`.
     * The index of an option is its position among the children.
     * For a footer, a search field, `avoidCollisions` or `collisionBoundary`,
     * use `Select.Content`.
     */
    children: ReactNode;
    /**
     * Object with CSS theme properties.
     */
    theme: DropdownListThemeType;
    /**
     * Custom CSS class of the list box: the element with the border and
     * the theme that holds the options.
     */
    className?: string;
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
