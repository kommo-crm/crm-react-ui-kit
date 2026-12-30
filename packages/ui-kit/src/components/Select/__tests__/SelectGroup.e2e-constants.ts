/**
 * Constants of the Select Group e2e cases. The test file runs in Node:
 * it imports them from here, not from the playground with the components.
 */

export const GROUP_LIST_CLASS_NAME = 'e2e-select-group-list';

export const GROUP_SELECT_CLASS_NAME = 'e2e-select-group';

/**
 * Font of the theme that the page of the tests does not set.
 */
export const OWN_THEME_FONT = 'Georgia';

export interface SelectGroupTestProps {
  /**
   * Default – `stack`: the caption of a snapshot shows only the props of its case.
   */
  stickyTitles?: 'single' | 'stack';
  /**
   * Number of the groups.
   */
  groupsCount?: number;
  /**
   * Number of the options in each group; numbered ones make up the missing.
   */
  optionsCount?: number;
  /**
   * Flag, the list is closed at first.
   */
  isClosed?: boolean;
  /**
   * Flag, the list has a search field.
   */
  hasSearch?: boolean;
  /**
   * Flag, Select.EmptyValueItem stands before the groups.
   */
  hasOptionBefore?: boolean;
  /**
   * Text of the selected option.
   */
  value?: string;
  /**
   * Query of the search field, which the test does not change.
   */
  query?: string;
  /**
   * Flag, the options come from a server: a query waits for the pause, which
   * outlasts the test.
   */
  isServer?: boolean;
  /**
   * State part in place of the options.
   */
  state?: 'loading' | 'error';
  /**
   * `long` – the first two titles do not fit into the list;
   * `badge` – the first two titles have an icon and a badge, the second one
   * does not fit into the list;
   * `untitled` – the first and the third groups have no title.
   */
  titles?: 'long' | 'badge' | 'untitled';
  /**
   * Width of the button in px.
   */
  width?: number;
  /**
   * `own` – a theme with another font and titles 48 px high.
   */
  theme?: 'own';
}
