import type React from 'react';

/**
 * `ref`, `className`, `style` and the rest attributes go to the root `<span>`
 * of ColorPill.
 * `title` replaces the tooltip taken from the text, an empty `title` removes it.
 */
export interface StageProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Color of the stage, any CSS color, such as the stage color from the data.
   * The text is light on a dark color and dark on the rest, including
   * a semi-transparent color and a color outside sRGB, such as `oklch()`.
   * For a stage without a color pass a fallback: on `transparent` the text
   * cannot be read in the alternative appearance.
   * `background-color` in `style` wins over it for the text color too.
   */
  backgroundColor: string;
  /**
   * Name of the stage. It is trimmed with an ellipsis when it does not fit.
   * Text content also provides the default browser tooltip.
   */
  children?: React.ReactNode;
}
