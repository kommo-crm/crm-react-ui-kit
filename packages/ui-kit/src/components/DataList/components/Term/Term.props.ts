import type React from 'react';

import type { DataListTermThemeType } from './Term.themes';

export interface TermProps extends React.ComponentPropsWithoutRef<'dt'> {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListTermThemeType;
  /**
   * Renders the single child element instead of its own `dt`. The child must
   * render a `dt`.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Text in one line with an ellipsis. A string is also the default `title`.
   */
  children: React.ReactNode;
}
