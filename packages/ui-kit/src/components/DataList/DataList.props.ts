import type React from 'react';

import { type DataListThemeType } from './DataList.themes';

type HTMLElementAttributes = React.HTMLAttributes<HTMLElement>;

export interface DataListRootProps extends HTMLElementAttributes {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListThemeType;
  /**
   * `DataList.Item` elements.
   */
  children?: React.ReactNode;
}
