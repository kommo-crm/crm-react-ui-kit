import type React from 'react';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { isNestedControl } from './isNestedControl';

/**
 * Keeps the keys of a field of the row with the field: the list does not
 * move or toggle on them. Escape and Tab still reach the list and close it.
 */
export const keepNestedControlKeys = (
  event: React.KeyboardEvent<HTMLElement>
) => {
  if (
    event.key !== KeyboardKey.ESCAPE &&
    event.key !== KeyboardKey.TAB &&
    isNestedControl(event.target, event.currentTarget)
  ) {
    event.stopPropagation();
  }
};
