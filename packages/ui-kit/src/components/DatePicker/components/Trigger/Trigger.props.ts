import type { ComponentPropsWithoutRef } from 'react';

/**
 * className, ref and native attributes target the button, or the child element
 * with `asChild`.
 */
export interface DatePickerTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  /**
   * Applies the trigger behavior to a single child that forwards its props and ref.
   * @default false
   */
  asChild?: boolean;
}
