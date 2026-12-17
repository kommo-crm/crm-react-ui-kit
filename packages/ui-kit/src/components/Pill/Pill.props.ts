import React from 'react';

import { type PillThemeType } from './Pill.themes';

/**
 * `ref`, `className`, `style` and the rest props go to the root `<span>`, not to
 * the nested one with the value.
 */
export interface PillProps
  extends Omit<React.ComponentPropsWithoutRef<'span'>, 'color'> {
  /**
   * Object with CSS properties of the theme.
   */
  theme: PillThemeType;
  /**
   * Pill size. The numbers are from `PillPrimaryTheme`, a theme can change them.
   *
   * - `s` - height 20, text 13/18
   * - `m` - height 24, text 15/20
   *
   * @default 'm'
   */
  size?: 's' | 'm';
  /**
   * Value to show: text or inline elements such as `<b>`. It stays on one line
   * and is trimmed with an ellipsis when it does not fit. Elements with their
   * own box, such as `Text`, `Badge` or a block, are cut without the ellipsis.
   *
   * Do not put links and buttons inside: focus scrolls the cut text away.
   */
  children?: React.ReactNode;
  /**
   * Background that comes with the value, any CSS color. It is painted over
   * the background of the theme, so a translucent color is blended with it, not
   * with the page. Override both with `background`, the theme one with
   * `background-color`.
   *
   * Keep colors of values out of `theme`: every new theme object adds
   * a `<style>` to the page.
   */
  backgroundColor?: string;
  /**
   * Border that comes with the value, any CSS color. The focused and invalid
   * states replace it.
   */
  borderColor?: string;
  /**
   * Text color for a background on which the color of the theme is hard to
   * read, any CSS color.
   */
  textColor?: string;
  /**
   * Highlights the pill selected with the arrow keys in a field. Changes the
   * look only: the field owns the selection and its keyboard.
   *
   * @default false
   */
  isFocused?: boolean;
  /**
   * Shows that the value did not pass validation. Looks like `isFocused` when
   * both are set.
   *
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Shows the pill of a disabled field. Changes the look only: handlers passed
   * to the pill still run.
   *
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Browser tooltip with the full value. Set it when `children` has elements,
   * pass an empty string to turn it off.
   *
   * @default `children` when it is plain text
   */
  title?: string;
}
