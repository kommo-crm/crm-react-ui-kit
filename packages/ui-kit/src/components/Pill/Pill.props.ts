import React from 'react';

import { type PillThemeType } from './Pill.themes';

/**
 * `ref`, `className`, `style` and the rest attributes go to the root `<span>`.
 * `title` replaces the tooltip taken from the text, an empty `title` removes it.
 */
export interface PillProps extends React.ComponentPropsWithoutRef<'span'> {
  /**
   * Object with CSS properties of the theme. Sizes: `PillPrimaryTheme` (24 px) and
   * `PillPrimarySmallTheme` (20 px). A tag color is set by overriding
   * `--crm-ui-kit-pill-border-color` and `--crm-ui-kit-pill-background-color`.
   * Every new theme object adds a `<style>` element with its values as is:
   * create the theme of a color once and check a color from data first, for
   * example with `/^[\da-f]{6}$/i`.
   */
  theme: PillThemeType;
  /**
   * Value to show. It stays on one line and is trimmed with an ellipsis when
   * it does not fit. When it is text, the browser tooltip always shows it in
   * full.
   */
  children?: React.ReactNode;
  /**
   * Shows that the value did not pass validation.
   *
   * @default false
   */
  isInvalid?: boolean;
  /**
   * Shows the pill of a disabled field. Changes the look only.
   *
   * @default false
   */
  isDisabled?: boolean;
}
