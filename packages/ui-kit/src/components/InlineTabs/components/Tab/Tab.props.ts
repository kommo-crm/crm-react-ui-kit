import type React from 'react';

import type { InlineTabsTabThemeType } from './Tab.themes';

/**
 * Where a tab is rendered.
 */
export type TabPlacement = 'panel' | 'menu' | 'measure';

/**
 * Focus and keyboard events happen on the tab trigger or the menu item, which
 * wrap the element that gets the props, so these handlers would never fire.
 */
type FocusAndKeyboardHandlers =
  | 'onFocus'
  | 'onFocusCapture'
  | 'onBlur'
  | 'onBlurCapture'
  | 'onKeyDown'
  | 'onKeyDownCapture'
  | 'onKeyUp'
  | 'onKeyUpCapture'
  | 'onKeyPress'
  | 'onKeyPressCapture';

/**
 * `ref`, `className` and the rest of the props go to the element inside the
 * one with `role="tab"`.
 */
export interface TabProps
  extends Omit<
    React.ComponentPropsWithoutRef<'div'>,
    FocusAndKeyboardHandlers
  > {
  /**
   * Object with CSS theme properties.
   */
  theme: InlineTabsTabThemeType;
  /**
   * Value of the tab, unique within the list.
   */
  value: string;
  /**
   * Number in the badge. No badge at zero, `99+` above 99.
   */
  counter?: number;
}
