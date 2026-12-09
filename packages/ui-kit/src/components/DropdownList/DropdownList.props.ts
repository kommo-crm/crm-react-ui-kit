import { HTMLAttributes, ReactNode, Ref } from 'react';

import { DropdownListThemeType } from './DropdownList.theme';

export type DropdownListPlacement = 'top' | 'bottom';

export interface DropdownListProps extends HTMLAttributes<HTMLDivElement> {
  /**
   * Object with CSS theme properties.
   */
  theme: DropdownListThemeType;
  /**
   * Content of the list, scrolled inside the component.
   */
  children: React.ReactNode;
  /**
   * Content under the scrolled one, stays in place while it scrolls.
   * It is not clipped by the list, so its popups can go beyond it.
   */
  footer?: ReactNode;
  /**
   * Custom CSS class for component.
   */
  className?: string;
  /**
   * Flag indicates whether the component is in the open state.
   */
  isOpened?: boolean;
  /**
   * Vertical placement of the list relative to its anchor.
   * Controlled internally by the consuming component (e.g. Select),
   * which resolves it from the available viewport space. Defaults to 'bottom'.
   */
  placement?: DropdownListPlacement;
  /**
   * Ref to the scrollable viewport of the list.
   */
  viewportRef?: Ref<HTMLDivElement>;
}
