import { type KeyboardEvent } from 'react';

/**
 * Checks whether the key belongs to text input through an IME. Safari
 * gives the Enter that ends the input after `compositionend`,
 * with `isComposing` false and `keyCode` 229.
 */
export const isComposingKey = (event: KeyboardEvent<HTMLElement>) => {
  return event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229;
};
