import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SuggestEmptyThemeType } from './Empty.themes';

/**
 * Props of the row shown when no option matches, a direct child of
 * `Suggest.List`. Without it the list with no matching option is closed. `ref`,
 * `className` and the rest of the props go to the `div` of the row.
 */
export interface EmptyProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'role'> {
  /**
   * Theme of the row.
   */
  theme: SuggestEmptyThemeType;
  /**
   * Content of the row, e.g. “Nothing found”.
   */
  children: ReactNode;
}
