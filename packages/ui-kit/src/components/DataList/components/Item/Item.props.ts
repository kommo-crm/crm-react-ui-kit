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
   * `DataList.Term`, `DataList.Value` and optional `DataList.Hint`.
   */
  children: React.ReactNode;
}
