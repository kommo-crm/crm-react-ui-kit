import type React from 'react';

export interface ValueProps extends React.ComponentPropsWithoutRef<'dd'> {
  /**
   * Renders the single child element instead of its own `dd`. The child must
   * render a `dd`.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Any content: text, a control, a badge.
   */
  children?: React.ReactNode;
}
