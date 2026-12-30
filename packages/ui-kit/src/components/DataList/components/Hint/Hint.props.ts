import type React from 'react';

import type { DataListHintThemeType } from './Hint.themes';

export interface HintProps extends React.ComponentPropsWithoutRef<'dd'> {
  /**
   * Object with CSS theme properties.
   */
  theme: DataListHintThemeType;
  /**
   * Renders the single child element instead of its own `dd`. The child must
   * render a `dd`.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Keeps the hint in one line with an ellipsis.
   *
   * @default false
   */
  isEllipsis?: boolean;
  /**
   * Number of lines after which the hint is truncated.
   */
  maxRows?: number;
  /**
   * Text under the value.
   */
  children: React.ReactNode;
}
