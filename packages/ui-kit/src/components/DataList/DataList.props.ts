import type React from 'react';

import { type DataListThemeType } from './DataList.themes';

type HTMLDListAttributes = React.HTMLAttributes<HTMLDListElement>;

export interface DataListRootProps extends HTMLDListAttributes {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListThemeType;
  /**
   * Renders the single child element instead of its own `<dl>`.
   * The child must render a `<dl>`, otherwise the items' `<dt>`/`<dd>`
   * end up outside a description list.
   * Classes, `style`, handlers and `ref` are merged with the child's ones,
   * other props are overridden by the child's. `children` must be a single
   * React element.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * `DataList.Item` elements.
   */
  children?: React.ReactNode;
}
