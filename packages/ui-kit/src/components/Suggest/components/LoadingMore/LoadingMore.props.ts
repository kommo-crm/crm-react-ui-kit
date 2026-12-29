import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of the row after the options while the next portion loads, a direct
 * child of `Suggest.List`. While it is there, `onLoadMore` is not called.
 * `ref`, `className` and the rest of the props go to the `div` of the row.
 */
export interface LoadingMoreProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Content of the row in place of the kit spinner.
   *
   * @default <Spinner theme={SpinnerPrimaryTheme} />
   */
  children?: ReactNode;
}
