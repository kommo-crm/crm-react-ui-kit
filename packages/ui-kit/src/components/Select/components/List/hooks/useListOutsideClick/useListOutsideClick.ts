import {
  createContext,
  type RefObject,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

import { noop } from '@ui-kit/utils';

import type {
  OpenList,
  UseListOutsideClickOptions,
  UseListOutsideClickResult,
} from './useListOutsideClick.types';

/**
 * State of the page at the start of a click, before the focus moves
 * and before other layers close.
 */
interface ClickStart {
  /**
   * Flag, whether an open list lies inside this one: the click
   * outside is left to that list. A list inside the inner one is open
   * only while the inner one is.
   */
  hasOpenInnerList: boolean;
  /**
   * Flag, whether a layer of the list content outside the list box,
   * such as a popover rendered through a portal, holds the focus.
   */
  isLayerFocused: boolean;
}

/**
 * Open lists of all Selects on the page.
 */
let openLists: OpenList[] = [];

/**
 * The list whose content renders the children: a Select there
 * lies inside it, a portal included.
 */
export const OuterListContext = createContext<OpenList | null>(null);

/**
 * Closes the list on a click outside it. A click is inside when React
 * passes it through the list box: a click in the box, in its content
 * rendered through a portal, or on a node that is gone from the DOM
 * by the time the click reaches the document, as an option of a nested
 * Select is. A click outside closes only the topmost layer: the innermost
 * open list, or a layer of the list content that holds the focus. Lists
 * that do not lie one in another close together.
 */
export const useListOutsideClick = (
  options: UseListOutsideClickOptions
): UseListOutsideClickResult => {
  const { isOpened, boxRef, onOutsideClick } = options;

  const outerList = useContext(OuterListContext);
  const list = useMemo<OpenList>(() => ({ outerList }), [outerList]);
  const onOutsideClickRef = useRef(onOutsideClick);

  onOutsideClickRef.current = onOutsideClick;

  const isClickInsideRef = useRef(false);
  const isPressInsideRef = useRef(false);
  const focusedElementRef = useRef<EventTarget | null>(null);
  const clickStartRef = useRef<ClickStart | null>(null);

  useLayoutEffect(() => {
    if (!isOpened) {
      return undefined;
    }

    openLists.push(list);
    isClickInsideRef.current = false;
    clickStartRef.current = null;

    const getClickStart = (): ClickStart => {
      const box = boxRef.current;
      const focused = focusedElementRef.current;

      return {
        hasOpenInnerList: openLists.some((item) => item.outerList === list),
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
      isPressInsideRef.current = false;
    };

    /**
     * A click from the keyboard, such as Enter on a button, has no press
     * of its own: the notes of a press that ended without a click,
     * such as a swipe or a right click, do not belong to it.
     */
    const handleClick = (event: MouseEvent) => {
      const isPress = event.detail > 0;
      const clickStart =
        (isPress ? clickStartRef.current : null) ?? getClickStart();
      const isInside =
        isClickInsideRef.current || (isPress && isPressInsideRef.current);

      clickStartRef.current = null;
      isClickInsideRef.current = false;
      isPressInsideRef.current = false;

      if (
        isInside ||
        clickStart.hasOpenInnerList ||
        clickStart.isLayerFocused
      ) {
        return;
      }

      onOutsideClickRef.current(event);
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
  }, [isOpened, boxRef, list]);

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

  /**
   * The document listener resets the flag on `pointerdown` before React
   * calls this one. A press released outside gives its `click` to the common
   * ancestor of both nodes, which lies outside the box.
   */
  const onPointerDownCapture = useCallback(() => {
    isPressInsideRef.current = true;
  }, []);

  return {
    list,
    onClickCapture,
    onFocusCapture,
    onBlurCapture,
    onPointerDownCapture,
  };
};

/**
 * Puts the list box into the stack of `useOnOutsideClick`, which keeps
 * a layer under the list, such as a modal, from closing on a click outside
 * the list. Renders nothing. The list closes in its own listener: an entry
 * of the list content above this one would hide a handler here.
 *
 * The stack calls only its last entry, and an entry goes on top a tick after
 * the effect that adds it. Rendered before the parts of the box, the entry
 * runs its effect first, so a layer that the parts register with the box
 * stays above it. It relies on that order inside `@kommo-crm/react-hooks`:
 * if the hook stops adding entries in effect order, a layer of the footer
 * content stops getting its clicks outside.
 */
export const OutsideClickStackEntry = (props: {
  boxRef: RefObject<HTMLElement>;
}) => {
  const { boxRef } = props;

  useOnOutsideClick({ ref: boxRef, handler: noop });

  return null;
};
