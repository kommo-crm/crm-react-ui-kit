import type React from 'react';

import type { DataListItemThemeType } from './Item.themes';

export interface ItemProps extends React.ComponentPropsWithoutRef<'div'> {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListItemThemeType;
  /**
   * Dims the term and the hint. The content of `DataList.Value` sets its
   * disabled look itself.
   *
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Renders the single child element instead of its own `div`. The child must
   * render a `div`.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * `DataList.Term`, `DataList.Value` and an optional `DataList.Hint`.
   */
  children: React.ReactNode;
}

export type ItemContextProps = Required<Pick<ItemProps, 'isDisabled'>>;
