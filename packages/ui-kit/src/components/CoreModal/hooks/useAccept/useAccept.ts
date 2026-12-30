import { type KeyboardEvent, useLayoutEffect, useRef, useState } from 'react';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { type AcceptAction } from '../../CoreModal.props';
import { useCoreModalContext } from '../../CoreModal.context';

import { type AcceptResult } from './useAccept.types';

/**
 * Runs the action of the main button and closes the modal with the reason
 * `accept`. The modal stays open if the action gives `false` or fails.
 */
export const useAccept = (
  displayName: string,
  onAccept?: AcceptAction
): AcceptResult => {
  const { isOpen, onCloseRequest } = useCoreModalContext(displayName);

  const [isAccepting, setIsAccepting] = useState(false);

  const onCloseRequestRef = useRef(onCloseRequest);
  const openingRef = useRef(0);

  onCloseRequestRef.current = onCloseRequest;

  /**
   * A modal closed during the action may be opened again before the action ends.
   * The late result belongs to the previous opening and has to be dropped.
   */
  useLayoutEffect(() => {
    if (!isOpen) {
      return;
    }

    return () => {
      openingRef.current += 1;
      setIsAccepting(false);
    };
  }, [isOpen]);

  const accept = async () => {
    const { current: opening } = openingRef;

    const isActual = () => opening === openingRef.current;

    let result: unknown = onAccept?.();

    if (typeof result === 'object') {
      setIsAccepting(true);

      try {
        result = await result;
      } finally {
        if (isActual()) {
          setIsAccepting(false);
        }
      }
    }

    if (result !== false && isActual()) {
      onCloseRequestRef.current('accept');
    }
  };

  const handleAcceptClick = () => {
    if (!isAccepting) {
      /**
       * An error of the action is not caught: it has to get to the error
       * monitoring of the application.
       */
      void accept();
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    /**
     * The Enter that opened the modal repeats while it is held, and must not
     * accept the modal at once.
     */
    if (
      event.key === KeyboardKey.ENTER &&
      !event.repeat &&
      event.target === event.currentTarget
    ) {
      event.preventDefault();
      handleAcceptClick();
    }
  };

  return {
    isAccepting,
    onAcceptClick: handleAcceptClick,
    onKeyDown: handleKeyDown,
  };
};
