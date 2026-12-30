import type { ComponentPropsWithoutRef } from 'react';

import type { ForkGroupItemThemeType } from './Item.themes';

/**
 * The ref, class name, events and native button attributes target the button
 * inside the list item.
 */
export interface ItemProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'disabled'> {
  /**
   * Object with CSS theme properties.
   */
  theme: ForkGroupItemThemeType;
  /**
   * Disables activation and removes the button from the tab order.
   * @default false
   */
  isDisabled?: boolean;
  /**
   * Native button type. The default keeps the card from submitting a parent
   * form.
   * @default 'button'
   */
  type?: ComponentPropsWithoutRef<'button'>['type'];
}
