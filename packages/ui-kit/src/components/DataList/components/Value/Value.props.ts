import type React from 'react';

type HTMLAttributes = React.HTMLAttributes<HTMLElement>;

export interface ValueProps extends HTMLAttributes {
  /**
   * Renders the single child element instead of its own `<dd>`.
   * The child must render a `<dd>`, otherwise the value is not paired with
   * its `<dt>` term.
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
