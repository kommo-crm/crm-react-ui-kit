import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SuggestLoadingMoreThemeType } from './LoadingMore.themes';

/**
 * Props of the row after the options while the next portion loads, a direct
 * child of `Suggest.List`. While it is there, `onLoadMore` is not called.
 * `ref`, `className` and the rest of the props go to the `div` of the row.
 */
export interface LoadingMoreProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Theme of the row. The font and the color are for `children`.
   */
  theme: SuggestLoadingMoreThemeType;
  /**
   * Content of the row in place of the kit spinner.
   *
   * @default <Spinner theme={SpinnerPrimaryTheme} />
   */
  children?: ReactNode;
}
