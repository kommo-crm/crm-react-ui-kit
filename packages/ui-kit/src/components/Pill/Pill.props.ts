import React from 'react';

import { type PillThemeType } from './Pill.themes';

interface PillOwnProps {
  /**
   * Object with CSS properties of the theme. It sets the size and the default
   * colors: `PillPrimaryTheme` (24 px) and `PillPrimarySmallTheme` (20 px).
   * A solid `backgroundColor` or another opacity is a theme of the consumer
   * with its own `--crm-ui-kit-pill-background-opacity`; a see-through tag is
   * a theme with `--crm-ui-kit-pill-background-color: transparent`.
   */
  theme: PillThemeType;
  /**
   * Value to show. It stays on one line and is trimmed with an ellipsis when
   * it does not fit. When it is text, the browser tooltip always shows it in
   * full.
   */
  children?: React.ReactNode;
  /**
   * Background color, any CSS color, such as the color of a tag as is. It is
   * drawn with the opacity of the theme, 0.3 in the themes of the kit, over
   * the background of the theme, so a tag looks the same on any page. An
   * empty string or no value gives the background of the theme alone.
   */
  backgroundColor?: string;
  /**
   * Text color, any CSS color. An empty string or no value gives the text
   * color of the theme. That one is light in the alternative appearance, so a
   * light `backgroundColor` needs `color` too.
   */
  color?: string;
  /**
   * Border color, any CSS color. `transparent` hides the border and keeps the
   * size. An empty string or no value gives the border color of the theme.
   * The borders of Focus and Invalid are drawn over it.
   */
  borderColor?: string;
  /**
   * Browser tooltip. An empty string removes it.
   *
   * @default the text of `children`; none when `children` is empty or has elements
   */
  title?: string;
  /**
   * Shows that the value did not pass validation.
   *
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Shows the pill of a disabled field. A button also gets the native
   * `disabled` and does not react to a click; a `<span>` changes the look only.
   *
   * @default false
   */
  isDisabled?: boolean;
}

/**
 * `ref`, `className`, `style` and the rest attributes go to the root `<span>`.
 * `style` is stronger than `color` and `borderColor`.
 */
interface PillSpanProps
  extends PillOwnProps,
    Omit<React.ComponentPropsWithoutRef<'span'>, keyof PillOwnProps> {
  /**
   * Tag of the root: `button` for a pill that reacts to a click.
   *
   * @default span
   */
  as?: 'span';
}

/**
 * `ref`, `className`, `style` and the rest attributes go to the root `<button>`.
 * `isDisabled` sets its `disabled`. `style` works as on a `<span>`.
 */
interface PillButtonProps
  extends PillOwnProps,
    Omit<
      React.ComponentPropsWithoutRef<'button'>,
      keyof PillOwnProps | 'disabled'
    > {
  /**
   * Tag of the root: `button` for a pill that reacts to a click.
   */
  as: 'button';
  /**
   * Type of the button. A wrapper that passes `undefined` keeps the default.
   *
   * @default button
   */
  type?: 'button' | 'submit' | 'reset';
}

export type PillProps = PillSpanProps | PillButtonProps;
