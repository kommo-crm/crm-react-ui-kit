import type React from 'react';

import { type TextProps } from '@ui-kit/components/Text';

export interface HintProps extends Omit<TextProps, 'size' | 'theme' | 'as'> {
  /**
   * Hint text. Placed inside `DataList.Item`, rendered under the value.
   */
  children: React.ReactNode;
}
