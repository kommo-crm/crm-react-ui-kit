import {
  createContext,
  type ForwardedRef,
  type KeyboardEventHandler,
  type RefObject,
} from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { LIST_DISPLAY_NAME } from '../../Select.parts';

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

/**
 * Part of the list box that hides the options while it is mounted.
 */
export type SelectStatusKind = 'loading' | 'error';

export interface SelectStatus {
  /**
   * Flag, whether `Select.Loading` is mounted.
   */
  isLoading: boolean;
  /**
   * Flag, whether `Select.Error` is mounted.
   */
  isError: boolean;
  /**
   * Number of the shown options; null – the options part is not mounted.
   */
  optionsCount: number | null;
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
   * Ref of `Select.List` forwarded to the `ul`.
   */
  optionsRef: ForwardedRef<HTMLUListElement>;
  /**
   * Id of the `ul` with the options for `aria-controls` of a search field.
   */
  listId: string;
  /**
   * Registers the id supplied by `Select.Options`.
   */
  setOptionsId: (id: string | undefined) => void;
  /**
   * Sets the navigation of the options; null when they are gone.
   */
  registerNavigation: (navigation: ListNavigation | null) => void;
  /**
   * Sets the query and the filter of `Select.Search`; null when the field
   * is gone.
   */
  setSearchState: (state: SelectSearchState | null) => void;
  /**
   * Marks a `Select.Search` as mounted; returns the function that marks it
   * as unmounted. Of several fields the last mounted one is shown.
   */
  registerSearch: (field: object) => () => void;
  /**
   * The `Select.Search` that is shown; null – no field has registered yet.
   */
  searchOwner: object | null;
  /**
   * Marks a part that hides the options as mounted; returns the function
   * that marks it as unmounted.
   */
  registerStatus: (kind: SelectStatusKind) => () => void;
  /**
   * Checks whether a mounted state part hides the options. Unlike
   * `SelectStatusContext`, counts the parts mounted in the current commit,
   * so an effect reads the result before the next render.
   */
  areOptionsHidden: () => boolean;
  /**
   * Sets the number of the shown options; null when the options part
   * is gone.
   */
  setOptionsCount: (count: number | null) => void;
}

/**
 * Returns the id of the option at an index among the shown options.
 */
const getOptionId = (listId: string, index: number) => {
  return `${listId}-option-${index}`;
};

const [SelectListProvider, useSelectListContext] =
  createComponentContext<SelectListContextProps>(LIST_DISPLAY_NAME);

/**
 * Flag context: true inside a list box.
 */
const ContentPresenceContext = createContext(false);

/**
 * Query and filter of `Select.Search` for the options; null – the list box
 * has no search field.
 */
const SelectSearchStateContext = createContext<SelectSearchState | null>(null);

/**
 * Mounted state parts and the number of the shown options.
 */
const SelectStatusContext = createContext<SelectStatus>({
  isLoading: false,
  isError: false,
  optionsCount: null,
});

export {
  SelectListProvider,
  useSelectListContext,
  ContentPresenceContext,
  SelectSearchStateContext,
  SelectStatusContext,
  getOptionId,
};
