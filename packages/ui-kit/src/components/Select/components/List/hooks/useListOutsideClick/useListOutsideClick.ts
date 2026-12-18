import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import type {
  UseListOutsideClickOptions,
  UseListOutsideClickResult,
} from './useListOutsideClick.types';

/**
 * State of the page at the start of a click, before the focus moves
 * and before other layers close.
 */
interface ClickStart {
  /**
   * Flag, whether the list is the last one opened.
   */
  isTopList: boolean;
  /**
   * Flag, whether a layer of the list content outside the list box,
   * such as a popover rendered through a portal, holds the focus.
   */
  isLayerFocused: boolean;
}

/**
 * Open lists of all Selects in the order they opened:
 * a click outside closes only the last one.
 */
let openLists: object[] = [];

/**
 * Closes the list on a click outside it. A click is inside when React
 * passes it through the list box: a click in the box, in its content
 * rendered through a portal, or on a node that is gone from the DOM
 * by the time the click reaches the document, as an option of a nested
 * Select is. A click outside closes only the topmost layer: the last opened
 * list, or a layer of the list content that holds the focus.
 */
export const useListOutsideClick = (
  options: UseListOutsideClickOptions
): UseListOutsideClickResult => {
  const { isOpened, boxRef, onOutsideClick } = options;

  const onOutsideClickRef = useRef(onOutsideClick);

  onOutsideClickRef.current = onOutsideClick;

  const isClickInsideRef = useRef(false);
  const focusedElementRef = useRef<EventTarget | null>(null);
  const clickStartRef = useRef<ClickStart | null>(null);

  /**
   * A new handler on every opening puts the list box on top of the stack
   * of `useOnOutsideClick`: the handlers under it, e.g. of a modal around
   * the Select, do not get the clicks outside the open list.
   * The list closes in its own listener: a handler of the list content
   * higher in that stack would hide the handler of the list.
   */
  const stackHandler = useMemo(() => {
    return () => isOpened;
  }, [isOpened]);

  useOnOutsideClick({ ref: boxRef, handler: stackHandler });

  useLayoutEffect(() => {
    if (!isOpened) {
      return undefined;
    }

    const list = {};

    openLists.push(list);
    isClickInsideRef.current = false;
    clickStartRef.current = null;

    const getClickStart = (): ClickStart => {
      const box = boxRef.current;
      const focused = focusedElementRef.current;

      return {
        isTopList: openLists[openLists.length - 1] === list,
        isLayerFocused:
          box !== null &&
          focused instanceof Node &&
          focused === document.activeElement &&
          !box.contains(focused),
      };
    };

    const handlePointerDown = () => {
      clickStartRef.current = getClickStart();
      isClickInsideRef.current = false;
    };

    const handleClick = () => {
      const clickStart = clickStartRef.current ?? getClickStart();
      const isInside = isClickInsideRef.current;

      clickStartRef.current = null;
      isClickInsideRef.current = false;

      if (isInside || !clickStart.isTopList || clickStart.isLayerFocused) {
        return;
      }

      onOutsideClickRef.current();
    };

    /**
     * The click that opens the list is still on its way to the document:
     * the listeners start on the next task so that it does not close the list.
     */
    const timeoutId = setTimeout(() => {
      document.addEventListener('pointerdown', handlePointerDown, true);
      document.addEventListener('click', handleClick);
    });

    return () => {
      clearTimeout(timeoutId);
      document.removeEventListener('pointerdown', handlePointerDown, true);
      document.removeEventListener('click', handleClick);
      openLists = openLists.filter((item) => item !== list);
    };
  }, [isOpened, boxRef]);

  const onClickCapture = useCallback(() => {
    isClickInsideRef.current = true;
  }, []);

  const onFocusCapture = useCallback<
    UseListOutsideClickResult['onFocusCapture']
  >((event) => {
    focusedElementRef.current = event.target;
  }, []);

  const onBlurCapture = useCallback(() => {
    focusedElementRef.current = null;
  }, []);

  return { onClickCapture, onFocusCapture, onBlurCapture };
};
