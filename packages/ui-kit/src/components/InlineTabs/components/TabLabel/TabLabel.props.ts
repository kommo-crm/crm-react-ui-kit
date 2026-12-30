import type React from 'react';

import type { InlineTabsTabLabelThemeType } from './TabLabel.themes';

export interface TabLabelProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS theme properties.
   */
  theme: InlineTabsTabLabelThemeType;
}
