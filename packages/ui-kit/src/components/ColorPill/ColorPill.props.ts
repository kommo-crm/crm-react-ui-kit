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
   * including a semi-transparent or invalid color and a color outside sRGB,
   * such as `oklch()`. An empty string leaves the pill without a background:
   * a fallback color is passed by the consumer.
   * `background-color` in `style` wins over it for the text color too.
   */
  backgroundColor: string;
  /**
   * Status name. It stays on one line and is trimmed with an ellipsis when
   * it does not fit. Text content also provides the default browser tooltip.
   */
  children?: React.ReactNode;
  /**
   * Browser tooltip. An empty string removes it.
   *
   * @default the text of `children`; none when `children` is empty or has elements
   */
  title?: string;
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
   * Tag to render.
   */
  as: 'button';
  /**
   * Type of the button. A wrapper that passes `undefined` keeps the default.
   *
   * @default button
   */
  type?: 'button' | 'submit' | 'reset';
}

/**
 * `ref`, `className`, `style` and the rest attributes go to the root element.
 */
export type ColorPillProps = ColorPillSpanProps | ColorPillButtonProps;
