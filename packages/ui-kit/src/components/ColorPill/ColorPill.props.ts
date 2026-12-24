import React from 'react';

import { type ColorPillThemeType } from './ColorPill.themes';

interface ColorPillOwnProps {
  /**
   * Object with CSS properties of the theme. Sizes:
   * `ColorPillPrimaryTheme` (24 px) and `ColorPillPrimarySmallTheme` (18 px).
   * The theme holds both text colors: dark and light.
   */
  theme: ColorPillThemeType;
  /**
   * Status color, any CSS color, such as the stage color from the data or a
   * CSS variable. The text is light on a dark color and dark on the rest,
   * including a semi-transparent or invalid color. An empty string leaves the
   * pill without a background: a fallback color is passed by the consumer.
   * `background-color` in `style` wins over it for the text color too.
   */
  backgroundColor: string;
  /**
   * Status name. It stays on one line and is trimmed with an ellipsis when
   * it does not fit. Text content also provides the default browser tooltip.
   */
  children?: React.ReactNode;
}

/**
 * Attributes of a button that a span does not have, such as `disabled` and
 * `type`. The span props forbid them: without `as` the union would accept them
 * and put them on the span.
 */
type ButtonOnlyAttributes = Partial<
  Record<
    Exclude<
      keyof React.ButtonHTMLAttributes<HTMLButtonElement>,
      keyof React.HTMLAttributes<HTMLSpanElement>
    >,
    never
  >
>;

interface ColorPillSpanProps
  extends ColorPillOwnProps,
    ButtonOnlyAttributes,
    Omit<
      React.ComponentPropsWithoutRef<'span'>,
      keyof ColorPillOwnProps | 'color'
    > {
  /**
   * Tag to render.
   *
   * @default span
   */
  as?: 'span';
}

interface ColorPillButtonProps
  extends ColorPillOwnProps,
    Omit<
      React.ComponentPropsWithoutRef<'button'>,
      keyof ColorPillOwnProps | 'color'
    > {
  /**
   * Tag to render. A button gets `type="button"` unless `type` is passed.
   */
  as: 'button';
}

/**
 * `ref`, `className`, `style` and the rest attributes go to the root element.
 * `title` replaces the tooltip taken from the text, an empty `title` removes it.
 */
export type ColorPillProps = ColorPillSpanProps | ColorPillButtonProps;
