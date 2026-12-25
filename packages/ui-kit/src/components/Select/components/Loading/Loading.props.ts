import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of `Select.Loading`. `ref`, `className` and the rest of the props go
 * to its `div`, which is rendered only while the part is shown.
 */
export type SelectLoadingProps = ComponentPropsWithoutRef<'div'> & {
  /**
   * Flag, whether the options are loading. Keep the part in the list box and
   * change the flag: with `filter={null}` the part shows itself while
   * the query waits for `searchDelay`, before the request starts.
   */
  isLoading: boolean;
  /**
   * Content in place of the kit spinner.
   * @default <Spinner theme={SpinnerPrimaryTheme} />
   */
  children?: ReactNode;
};
