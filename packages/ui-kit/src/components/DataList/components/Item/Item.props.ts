import type React from 'react';

type HTMLDivAttributes = React.HTMLAttributes<HTMLDivElement>;

export interface ItemProps extends HTMLDivAttributes {
  /**
   * Marks the item as unavailable: its term and hint are dimmed.
   * The content of `DataList.Value` is not affected.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Renders the single child element instead of its own `<div>`.
   * The child must render a `<div>`, the only element that can group
   * `<dt>`/`<dd>` inside a `<dl>`.
   * Classes, `style`, handlers and `ref` are merged with the child's ones,
   * other props are overridden by the child's. `children` must be a single
   * React element.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * `DataList.Term`, `DataList.Value` and optional `DataList.Hint`.
   */
  children: React.ReactNode;
}
