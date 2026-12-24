import { type KeyboardEvent, useRef } from 'react';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

/**
 * Keeps an element from acting on Enter that was pressed elsewhere. Focus can
 * move here between the keydown and the keypress of one press when the popup
 * opens or closes, and a held key repeats after it.
 */
export const useOwnEnter = () => {
  const isOwn = useRef(false);

  return {
    handleKeyDown: (event: KeyboardEvent) => {
      if (event.key === KeyboardKey.ENTER && event.repeat) {
        event.preventDefault();
      }

      isOwn.current =
        event.key === KeyboardKey.ENTER && !event.defaultPrevented;
    },
    handleKeyPress: (event: KeyboardEvent) => {
      if (event.key === KeyboardKey.ENTER && !isOwn.current) {
        event.preventDefault();
      }

      isOwn.current = false;
    },
    /**
     * The keydown can move focus away, and its keypress never comes here.
     */
    handleBlur: () => {
      isOwn.current = false;
    },
  };
};
