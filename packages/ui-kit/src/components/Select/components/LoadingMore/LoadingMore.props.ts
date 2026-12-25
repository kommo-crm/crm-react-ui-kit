import { type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { type SelectStatusThemeType } from '../Status';

/**
 * Props of `Select.LoadingMore`. `ref`, `className` and the rest of the props
 * go to the row.
 */
export type SelectLoadingMoreProps = Omit<
  ComponentPropsWithoutRef<'div'>,
  'children'
> & {
  /**
   * Object with CSS properties of the theme: `SelectStatusTheme`. The row
   * uses only `--crm-ui-kit-select-status-height`.
   */
  theme: SelectStatusThemeType;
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
