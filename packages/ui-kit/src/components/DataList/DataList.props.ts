import type React from 'react';

export interface DataListRootProps
  extends React.ComponentPropsWithoutRef<'dl'> {
  /**
   * Renders the single child element instead of its own `dl`. The child must
   * render a `dl`.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * `DataList.Item` elements.
   */
  children?: React.ReactNode;
}
