import {
  createContext,
  type KeyboardEventHandler,
  type RefObject,
  useContext,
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
   * Sets the navigation of the options; null when they are gone.
   */
  registerNavigation: (navigation: ListNavigation | null) => void;
}

const [SelectListProvider, useListBoxContext] =
  createComponentContext<SelectListContextProps>(CONTENT_DISPLAY_NAME);

/**
 * Flag context: true inside a list box.
 */
const ContentPresenceContext = createContext(false);

/**
 * Returns the context of the list box to a part of it. A Select inside
 * the box, e.g. in its footer, starts its own parts: the context of
 * the outer box does not reach them.
 */
const useSelectListContext = (consumerName: string) => {
  const context = useListBoxContext(consumerName);
  const isInListBox = useContext(ContentPresenceContext);

  if (!isInListBox) {
    throw new Error(
      `\`${consumerName}\` must be used within \`${CONTENT_DISPLAY_NAME}\``
    );
  }

  return context;
};

export { SelectListProvider, useSelectListContext, ContentPresenceContext };
