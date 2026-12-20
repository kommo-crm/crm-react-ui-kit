import {
  createContext,
  type KeyboardEventHandler,
  type RefObject,
} from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { CONTENT_DISPLAY_NAME } from '../../Select.parts';

export interface ListNavigation {
  /**
   * Handles the list keys: the arrows, Enter, Space and Escape.
   */
  onKeyDown: KeyboardEventHandler<HTMLElement>;
  /**
   * Highlights an option and scrolls it to the middle, as the arrows do.
   */
  highlightOption: (index: number) => void;
}

export interface SelectListContextProps extends ListNavigation {
  /**
   * Passes the keys of a part to the options: the arrows and Enter.
   * Space and Escape stay with the part.
   */
  onKeyDown: KeyboardEventHandler<HTMLElement>;
  /**
   * The `ul` with the options; null until the options are rendered.
   */
  listRef: RefObject<HTMLUListElement>;
  /**
   * The scrollable element shared by all parts of the list box.
   */
  viewportRef: RefObject<HTMLDivElement>;
  /**
   * Sets the navigation of the options; null when they are gone.
   */
  registerNavigation: (navigation: ListNavigation | null) => void;
}

const [SelectListProvider, useSelectListContext] =
  createComponentContext<SelectListContextProps>(CONTENT_DISPLAY_NAME);

/**
 * Flag context: true inside a list box.
 */
const ContentPresenceContext = createContext(false);

export { SelectListProvider, useSelectListContext, ContentPresenceContext };
