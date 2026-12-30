import type React from 'react';

import { type SearchIconThemeType } from './Icon.themes';

export interface IconProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS theme properties.
   */
  theme: SearchIconThemeType;
  /**
   * Icon in place of the kit magnifier.
   */
  children?: React.ReactNode;
}
