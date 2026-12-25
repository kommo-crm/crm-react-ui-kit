/**
 * Constants of the Select Search e2e cases. The test file runs in Node:
 * it imports them from here, not from the playground with the components.
 */

export const SEARCH_LIST_CLASS_NAME = 'e2e-select-search-list';

export const SEARCH_SELECT_CLASS_NAME = 'e2e-select-search';

/**
 * What the list box with a search field shows.
 */
export type SelectSearchScenario =
  | 'opened'
  | 'query'
  | 'longQuery'
  | 'ownIcons'
  | 'narrow'
  | 'nothingFound'
  | 'loading'
  | 'pause'
  | 'error'
  | 'loadingMore'
  | 'longEmpty'
  | 'longError'
  | 'closed'
  | 'closedThemeTop'
  | 'retry'
  | 'loadMore'
  | 'nested'
  | 'portalled'
  | 'emptyValue';

export interface SelectSearchTestProps {
  scenario: SelectSearchScenario;
}

/**
 * Attribute of the body with the number of `onLoadMore` calls.
 */
export const LOADS_ATTRIBUTE = 'data-e2e-loads';
