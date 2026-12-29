import type React from 'react';

import { type DropdownListThemeType } from '@ui-kit/components/DropdownList';

/**
 * Props of the panel. `className` goes to the panel with the border.
 * The `ul` of the options takes the `ref` of `CheckboxesDropdown.Options`.
 */
export interface ListProps {
  /**
   * Theme of the panel.
   */
  theme: DropdownListThemeType;
  /**
   * `CheckboxesDropdown.Search`, `CheckboxesDropdown.Options`,
   * `CheckboxesDropdown.Loading` and `CheckboxesDropdown.Empty`.
   */
  children: React.ReactNode;
  /**
   * Element to render the panel into, as `container` of `Select.List`.
   * The panel takes its top, left and width from the nearest positioned
   * ancestor there: the consumer places the container over the dropdown.
   */
  container?: Element | DocumentFragment | null;
  /**
   * Custom CSS class of the panel.
   */
  className?: string;
}
