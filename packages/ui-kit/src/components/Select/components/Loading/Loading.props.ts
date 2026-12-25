import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

/**
 * Props of `Select.Loading`. `ref`, `className` and the rest of the props go
 * to its `div`.
 */
export type SelectLoadingProps = ComponentPropsWithoutRef<'div'> & {
  /**
   * Content in place of the kit spinner.
   * @default <Spinner theme={SpinnerPrimaryTheme} />
   */
  children?: ReactNode;
};
