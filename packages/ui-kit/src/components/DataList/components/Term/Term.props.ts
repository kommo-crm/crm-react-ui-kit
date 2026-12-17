import type React from 'react';

import { type TextProps } from '@ui-kit/components/Text';

export interface TermProps
  extends Omit<TextProps, 'size' | 'theme' | 'isEllipsis' | 'maxRows' | 'as'> {
  /**
   * Id of the control in `DataList.Value`. When passed, the term text is
   * wrapped in a `<label>` linked to that control.
   */
  htmlFor?: React.LabelHTMLAttributes<HTMLLabelElement>['htmlFor'];
  /**
   * Term text. Rendered in a single line and truncated with an ellipsis
   * when it does not fit the term column. A string is also used as `title`
   * to show the full text on hover; pass `title` to override it.
   */
  children: React.ReactNode;
}
