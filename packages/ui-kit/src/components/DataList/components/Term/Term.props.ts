import type React from 'react';

import { type TextProps } from '@ui-kit/components/Text';

export interface TermProps
  extends Omit<TextProps, 'size' | 'theme' | 'isEllipsis' | 'maxRows' | 'as'> {
  /**
   * Renders the single child element instead of its own `<dt>`.
   * The child must render a `<dt>`, otherwise the term is not paired with
   * its `<dd>` values.
   * Classes, `style`, handlers and `ref` are merged with the child's ones,
   * other props are overridden by the child's. `children` must be a single
   * React element.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Term text. Rendered in a single line and truncated with an ellipsis
   * when it does not fit the term column. A string is also used as `title`
   * to show the full text on hover; pass `title` to override it.
   */
  children: React.ReactNode;
}
