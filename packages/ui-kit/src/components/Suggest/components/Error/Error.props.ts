import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SuggestErrorThemeType } from './Error.themes';

/**
 * Props of the row shown instead of the options when they fail to load, a direct
 * child of `Suggest.List`. While it is there, the options are hidden. `ref`,
 * `className` and the rest of the props go to the `div` of the row.
 */
export interface ErrorProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'role'> {
  /**
   * Theme of the row.
   */
  theme: SuggestErrorThemeType;
  /**
   * Content of the row: a text and a link to try again.
   */
  children: ReactNode;
}
