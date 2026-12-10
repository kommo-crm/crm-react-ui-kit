import type React from 'react';

type HTMLElementAttributes = React.HTMLAttributes<HTMLElement>;

export interface ItemProps extends HTMLElementAttributes {
  /**
   * Marks the item as unavailable: its term and hint are dimmed.
   * The content of `DataList.Value` is not affected.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * `DataList.Term`, `DataList.Value` and optional `DataList.Hint`.
   */
  children: React.ReactNode;
}
