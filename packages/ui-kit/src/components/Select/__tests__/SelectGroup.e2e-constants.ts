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
  groupsCount?: number;
  optionsCount?: number;
  isClosed?: boolean;
  hasSearch?: boolean;
  hasOptionBefore?: boolean;
  /**
   * Text of the selected option.
   */
  value?: string;
  query?: string;
  state?: 'loading' | 'error';
  titles?: 'long';
  width?: number;
  theme?: 'own';
}
