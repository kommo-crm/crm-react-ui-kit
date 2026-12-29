import type React from 'react';

export interface PipelineProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Name of the pipeline. It is trimmed with an ellipsis when it does not fit.
   * A text shows in full in the browser tooltip: `title` replaces it, an empty
   * `title` removes it.
   */
  children?: React.ReactNode;
}
