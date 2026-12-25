import {
  createContext,
  type ForwardedRef,
  type KeyboardEventHandler,
  type RefObject,
} from 'react';

import { createComponentContext } from '@ui-kit/lib/react';

import { LIST_DISPLAY_NAME } from '../../Select.parts';

import { type SelectFilter } from '../../Select.types';

export interface SelectSearchState {
  /**
   * Query of the search field, trimmed; '' – no query.
   */
  query: string;
  /**
   * Query of the options shown, trimmed: `query` with a filter, the query
   * sent to `onSearch` with `filter={null}`, as the options of a server
   * come after it.
   */
  listQuery: string;
  /**
   * Flag, whether the query waits for `searchDelay` with `filter={null}`:
   * the options of a server for it are still to be requested.
   */
  isPending: boolean;
  /**
   * Check of the options for a query; null – the options are shown as they
   * are, e.g. when they come from a server.
   */
  filter: SelectFilter | null;
}

/**
 * Part of the list box that hides the options: `Select.Loading` while it is
 * shown, `Select.Error` while it is mounted.
 */
export type SelectStatusKind = 'loading' | 'error';

export interface SelectStatus {
  /**
   * Flag, whether `Select.Loading` is shown.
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

export interface SelectListContextProps {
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
   * Sets the handler of the list keys of the options: the arrows, Enter,
   * Space and Escape; null when they are gone.
   */
  registerNavigation: (
    navigate: KeyboardEventHandler<HTMLElement> | null
  ) => void;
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
   * Marks a part as hiding the options; returns the function that removes
   * the mark.
   */
  registerStatus: (kind: SelectStatusKind) => () => void;
  /**
   * Checks whether a state part hides the options. Unlike
   * `SelectStatusContext`, counts the parts marked in the current commit,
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
 * State parts that hide the options and the number of the shown options.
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
