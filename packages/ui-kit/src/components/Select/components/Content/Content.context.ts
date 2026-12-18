import {
  createContext,
  type KeyboardEventHandler,
  type RefObject,
} from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { CONTENT_DISPLAY_NAME } from '../../Select.parts';

import { type SelectFilter } from '../../Select.types';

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

export interface SelectSearchState {
  /**
   * Query that `Select.Search` has applied, trimmed; '' – no query.
   */
  query: string;
  /**
   * Check of the options for a query; null – the options are shown as they
   * are, e.g. when they come from a server.
   */
  filter: SelectFilter | null;
}

export interface SelectListContextProps extends ListNavigation {
  /**
   * The `ul` with the options; null until the options are rendered.
   */
  listRef: RefObject<HTMLUListElement>;
  /**
   * Sets the navigation of the options; null when they are gone.
   */
  registerNavigation: (navigation: ListNavigation | null) => void;
  /**
   * Sets the query and the filter of `Select.Search`; null when the field
   * is gone.
   */
  setSearchState: (state: SelectSearchState | null) => void;
}

const [SelectListProvider, useSelectListContext] =
  createComponentContext<SelectListContextProps>(CONTENT_DISPLAY_NAME);

/**
 * Flag context: true inside a list box.
 */
const ContentPresenceContext = createContext(false);

/**
 * Query and filter of `Select.Search` for the options; null – the list box
 * has no search field.
 */
const SelectSearchStateContext = createContext<SelectSearchState | null>(null);

export {
  SelectListProvider,
  useSelectListContext,
  ContentPresenceContext,
  SelectSearchStateContext,
};
