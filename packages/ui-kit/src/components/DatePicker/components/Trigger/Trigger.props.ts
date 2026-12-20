import type { ComponentPropsWithoutRef } from 'react';

export interface DatePickerTriggerProps
  extends Omit<ComponentPropsWithoutRef<'button'>, 'type'> {
  /**
   * Applies the trigger behavior to a single child that forwards its props and ref.
   */
  asChild?: boolean;
}
