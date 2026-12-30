import type React from 'react';

import type { InlineTabsTabMenuIconThemeType } from './TabMenuIcon.themes';

export interface TabMenuIconProps
  extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS theme properties.
   */
  theme: InlineTabsTabMenuIconThemeType;
}
