import type React from 'react';

import { type CheckboxesDropdownArrowThemeType } from './Arrow.themes';

/**
 * Props of the arrow. `ref`, `className` and the rest of the props go
 * to the `span`.
 */
export interface ArrowProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Theme of the arrow and of the spinner in its place.
   */
  theme: CheckboxesDropdownArrowThemeType;
  /**
   * Own icon in place of the arrow. While the options load, a spinner
   * is shown in its place.
   */
  children?: React.ReactNode;
}
