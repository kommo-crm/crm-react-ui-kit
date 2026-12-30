/**
 * Constants of the CheckboxesDropdown e2e cases. The test file runs in Node:
 * it imports them from here, not from the playground with the components.
 */

export const DROPDOWN_CLASS_NAME = 'e2e-checkboxes-dropdown';

export const LIST_CLASS_NAME = 'e2e-checkboxes-dropdown-list';

/**
 * What the dropdown shows.
 */
export type CheckboxesDropdownScenario =
  | 'none'
  | 'one'
  | 'some'
  | 'six'
  | 'all'
  | 'twoVisible'
  | 'disabled'
  | 'loading'
  | 'invalid'
  | 'narrow'
  | 'longText'
  | 'opened'
  | 'openedSome'
  | 'openedAll'
  | 'openedNoSearch'
  | 'query'
  | 'nothingFound'
  | 'icons'
  | 'customOption'
  | 'loadingMore'
  | 'narrowOpened'
  | 'openedLoading'
  | 'customBorder'
  | 'customFocusBorder';

export interface CheckboxesDropdownTestProps {
  /**
   * Case of the dropdown.
   */
  scenario: CheckboxesDropdownScenario;
}
