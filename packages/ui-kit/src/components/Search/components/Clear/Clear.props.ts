import type React from 'react';

/**
 * Props of the clear button. It is always `type="button"`, out of the tab
 * order and hidden from assistive technology: the query is cleared
 * from the keyboard in the input itself.
 */
export interface ClearProps
  extends Omit<
    React.ComponentPropsWithoutRef<'button'>,
    'type' | 'tabIndex' | 'aria-hidden'
  > {
  /**
   * Icon in place of the kit cross.
   */
  children?: React.ReactNode;
}
