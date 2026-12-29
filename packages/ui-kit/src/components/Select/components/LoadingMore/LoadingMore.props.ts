import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectLoadingMoreThemeType } from './LoadingMore.theme';

/**
 * Props of `Select.LoadingMore`. `ref`, `className` and the rest of the props
 * go to the row.
 */
export type SelectLoadingMoreProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Object with CSS properties of the theme.
   */
  theme: SelectLoadingMoreThemeType;
  /**
   * Content of the row in place of the kit spinner.
   * @default <Spinner theme={SpinnerPrimaryTheme} />
   */
  children?: ReactNode;
  /**
   * Custom CSS class of the row.
   */
  className?: string;
};
