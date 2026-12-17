import type React from 'react';

type HTMLAttributes = React.HTMLAttributes<HTMLElement>;

export interface ValueProps extends HTMLAttributes {
  /**
   * Renders the single child element instead of its own `<dd>`.
   * Classes, `style`, handlers and `ref` are merged with the child's ones,
   * other props are overridden by the child's. `children` must be a single
   * React element.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Any content: text, control, badge.
   */
  children?: React.ReactNode;
}
