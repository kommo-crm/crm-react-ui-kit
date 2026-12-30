import type React from 'react';

export interface InlineTabsProps
  extends Omit<
    React.ComponentPropsWithoutRef<'div'>,
    'onChange' | 'defaultValue'
  > {
  /**
   * Value of the selected tab in controlled mode.
   */
  value?: string;
  /**
   * Value of the tab selected on the first render in uncontrolled mode.
   */
  defaultValue?: string;
  /**
   * Called with the value of the tab the user selects.
   */
  onChange?: (value: string) => void;
  /**
   * `InlineTabs.List` and `InlineTabs.Content` elements.
   */
  children?: React.ReactNode;
}
