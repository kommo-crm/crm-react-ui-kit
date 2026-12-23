import type React from 'react';

/**
 * Props of the panel. `className` goes to the panel with the border.
 * The `ul` of the options takes the `ref` of `CheckboxesDropdown.Options`.
 */
export interface ListProps {
  /**
   * `CheckboxesDropdown.Search`, `CheckboxesDropdown.Options`,
   * `CheckboxesDropdown.Loading` and `CheckboxesDropdown.Empty`.
   */
  children: React.ReactNode;
  /**
   * Element to render the panel into, e.g. to get out of a parent with
   * `overflow: hidden`. The panel stays over the border of the dropdown.
   */
  container?: Element | DocumentFragment | null;
  /**
   * Custom CSS class of the panel.
   */
  className?: string;
}
