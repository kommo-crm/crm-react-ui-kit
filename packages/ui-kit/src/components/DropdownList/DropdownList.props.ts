import { HTMLAttributes, ReactNode } from 'react';

import { type ScrollAreaProps } from '@ui-kit/components/ScrollArea';

import { DropdownListThemeType } from './DropdownList.theme';

export type DropdownListPlacement = 'top' | 'bottom';

export interface DropdownListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Object with CSS theme properties.
   */
  theme: DropdownListThemeType;
  /**
   * Parts of the list box from top to bottom.
   */
  children: ReactNode;
  /**
   * Custom CSS class of the list box.
   */
  className?: string;
  /**
   * Flag that renders the list box.
   */
  isOpened?: boolean;
}

/**
 * Props of `DropdownList.Viewport`. `className` goes to the root of the scroll
 * area, `ref` and the rest of the props go to the scrollable viewport.
 */
export type DropdownListViewportProps = Omit<
  ScrollAreaProps,
  'theme' | 'children'
> & {
  /**
   * Content that scrolls under the scroll bar.
   */
  children: ReactNode;
};

export type DropdownListSectionProps = HTMLAttributes<HTMLDivElement>;
