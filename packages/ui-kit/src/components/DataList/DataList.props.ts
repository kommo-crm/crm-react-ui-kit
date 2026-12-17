import type React from 'react';

import { type DataListThemeType } from './DataList.themes';

type HTMLDListAttributes = React.HTMLAttributes<HTMLDListElement>;

export interface DataListRootProps extends HTMLDListAttributes {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListThemeType;
  /**
   * `DataList.Item` elements.
   */
  children?: React.ReactNode;
}
