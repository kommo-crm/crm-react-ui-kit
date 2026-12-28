import type React from 'react';

export interface PipelineProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Name of the pipeline. It is trimmed with an ellipsis when it does not fit.
   */
  children?: React.ReactNode;
  /**
   * Browser tooltip. An empty string removes it.
   *
   * @default the text of `children`; none when `children` is empty or has elements
   */
  title?: string;
}
