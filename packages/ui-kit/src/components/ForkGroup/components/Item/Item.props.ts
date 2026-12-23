import type { ComponentPropsWithoutRef } from 'react';

/**
 * The ref, class name, events and native button attributes target the button
 * inside the list item.
 */
export interface ItemProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'disabled'> {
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
