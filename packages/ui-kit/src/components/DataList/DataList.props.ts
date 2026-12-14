import type React from 'react';

import { type DataListThemeType } from './DataList.themes';

type HTMLDivAttributes = React.HTMLAttributes<HTMLDivElement>;

export interface DataListRootProps extends HTMLDivAttributes {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListThemeType;
  /**
   * `DataList.Item` elements.
   */
  children?: React.ReactNode;
}
