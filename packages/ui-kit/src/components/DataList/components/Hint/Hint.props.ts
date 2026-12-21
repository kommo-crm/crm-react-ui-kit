import type React from 'react';

import { type TextProps } from '@ui-kit/components/Text';

export interface HintProps extends Omit<TextProps, 'size' | 'theme' | 'as'> {
  /**
   * Renders the single child element instead of its own `<dd>`.
   * The child must render a `<dd>`, otherwise the hint is not paired with
   * its `<dt>` term.
   * Classes, `style`, handlers and `ref` are merged with the child's ones,
   * other props are overridden by the child's. `children` must be a single
   * React element.
   *
   * @default false
   */
  asChild?: boolean;
  /**
   * Hint text. Placed inside `DataList.Item`, rendered under the value.
   */
  children: React.ReactNode;
}
