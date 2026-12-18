import { HTMLAttributes, ReactNode, UIEventHandler } from 'react';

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

export interface DropdownListViewportProps {
  /**
   * Content that scrolls under the scroll bar.
   */
  children: ReactNode;
  /**
   * Callback on scrolling of the viewport.
   */
  onScroll?: UIEventHandler<HTMLDivElement>;
}

export type DropdownListSectionProps = HTMLAttributes<HTMLDivElement>;
