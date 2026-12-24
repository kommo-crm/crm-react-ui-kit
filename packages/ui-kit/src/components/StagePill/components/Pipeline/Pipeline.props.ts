import type React from 'react';

/**
 * `title` replaces the tooltip taken from the text, an empty `title` removes it.
 */
export interface PipelineProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Name of the pipeline. It is trimmed with an ellipsis when it does not fit.
   * Text content also provides the default browser tooltip.
   */
  children?: React.ReactNode;
}
