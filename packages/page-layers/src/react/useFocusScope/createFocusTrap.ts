import {
  addLayer,
  getElementsBelow,
  getLayers,
  setLayerClosing,
  subscribeToLayerStackUpdate,
} from '../../LayerStack/LayerStack.js';

import {
  cancelReturn,
  endReturn,
  findHeir,
  getOpener,
  isInClosedScope,
  isNothingFocused,
  startReturn,
} from './returnFocus.js';
import { getWrappedTabStop } from './tabStops.js';

export interface FocusTrap {
  /**
   * Moves the focus into the element and keeps it there while no other layer
   * lies above. `focusedElement` is the one that had the focus before.
   */
  hold: (focusedElement: Element | null) => void;
  /**
   * Lets the focus go and returns it. The trap may be held again until it is
   * destroyed.
   */
  release: () => void;
  /**
   * Tells the trap that the event came from its own content, which may lie in
   * a React portal outside of the element.
   */
  addOwnEvent: (event: Event) => void;
  destroy: () => void;
}

const moveFocus = (element: HTMLElement) => {
  element.focus({ preventScroll: true });
};

/**
 * The browser moves the focus to `body` when the focused element is removed or
 * hidden.
 */
const isFocusLost = () => isNothingFocused(document.activeElement);

export const createFocusTrap = (element: HTMLElement): FocusTrap => {
  /**
   * The element may be used without `useDismissableLayer`.
   */
  const ownLayer = getElementsBelow(element) ? null : addLayer(element);

  /**
   * The stack forgets the place of a removed element, while the focus returns
   * a moment later.
   */
  let elementsBelow: readonly HTMLElement[] = [];

  let isHeldBefore = false;
  let opener: Element | null = null;

  /**
   * The first one gets the focus again when the element is reopened: React
   * applies `autoFocus` only on mount.
   */
  let firstFocused: HTMLElement | null = null;
  let lastFocused: HTMLElement | null = null;

  /**
   * `lastFocused` may lie in a portal and be removed together with it.
   */
  let lastFocusedInside: HTMLElement | null = null;
  let ownEvent: Event | null = null;

  let returnTimer: ReturnType<typeof setTimeout> | undefined;
  let stopListening: (() => void) | undefined;

  const updateElementsBelow = () => {
    elementsBelow = getElementsBelow(element) ?? elementsBelow;
  };

  const hasLayerAbove = () => {
    updateElementsBelow();

    return getLayers().some((layer) => {
      return layer !== element && !elementsBelow.includes(layer);
    });
  };

  const isFocusInside = () => element.contains(document.activeElement);

  /**
   * Whether the application itself has moved the focus after closing.
   */
  const isFocusMoved = () => {
    const { activeElement } = document;

    /**
     * The content in a portal is not inside of the element, but its focus is
     * returned too.
     */
    return (
      !isFocusLost() &&
      activeElement !== lastFocused &&
      !isInClosedScope(activeElement)
    );
  };

  /**
   * The last focused element that can take the focus back.
   */
  const getLastFocused = () => {
    /**
     * `lastFocused` may lie in a window opened from this one. While that window
     * closes, nothing in it takes the focus.
     */
    return lastFocused?.isConnected && !isInClosedScope(lastFocused)
      ? lastFocused
      : lastFocusedInside;
  };

  const restoreFocus = (target: HTMLElement | null) => {
    if (target?.isConnected) {
      moveFocus(target);
    }

    /**
     * The target is gone or no longer takes the focus.
     */
    if (!target || document.activeElement !== target) {
      moveFocus(element);
    }
  };

  const handleFocusIn = (event: FocusEvent) => {
    const target = event.target as HTMLElement;

    if (element.contains(target)) {
      lastFocused = target;
      lastFocusedInside = target;

      return;
    }

    if (event === ownEvent) {
      lastFocused = target;

      return;
    }

    /**
     * Third-party scripts draw a payment confirmation or a captcha over the page
     * in their own frame and know nothing about the layers.
     */
    if (target instanceof HTMLIFrameElement) {
      return;
    }

    /**
     * `autoFocus` in a layer that opens above works during the commit, before
     * the layer gets into the stack. The microtask runs after that.
     */
    queueMicrotask(() => {
      if (
        !stopListening ||
        document.activeElement !== target ||
        hasLayerAbove()
      ) {
        return;
      }

      /**
       * A menu gives the focus to its button only after it closes, when the
       * window opened from it already holds the focus. The menu item is removed
       * by then, so the button is the one to return the focus to.
       */
      if (!opener?.isConnected || opener === document.body) {
        opener = target;
      }

      restoreFocus(getLastFocused());
    });
  };

  const handleFocusOut = (event: FocusEvent) => {
    /**
     * The user pressed an empty place. The field they left does not get the
     * focus back: a field with suggestions would open its list again.
     */
    if (!event.relatedTarget && isFocusLost()) {
      lastFocused = element;
      lastFocusedInside = element;
    }
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    const isPlainTab =
      event.key === 'Tab' && !event.altKey && !event.ctrlKey && !event.metaKey;

    if (!isPlainTab || event.defaultPrevented) {
      return;
    }

    /**
     * A layer above doesn't matter here: a date picker leaves the focus in the
     * field.
     */
    const tabStop = getWrappedTabStop(
      element,
      document.activeElement ?? element,
      event.shiftKey
    );

    if (tabStop !== undefined) {
      event.preventDefault();
      /**
       * Scrolls to the element the same way as Tab does.
       */
      tabStop?.focus();
    }
  };

  const handleContentChange = () => {
    if (isFocusLost() && !hasLayerAbove()) {
      moveFocus(element);
    }
  };

  const handleStackUpdate = () => {
    updateElementsBelow();

    /**
     * The layer above may be gone without returning the focus. The delay lets it
     * do that first.
     */
    setTimeout(() => {
      if (stopListening && isFocusLost() && !hasLayerAbove()) {
        restoreFocus(getLastFocused());
      }
    });
  };

  const startListening = () => {
    const contentObserver = new MutationObserver(handleContentChange);
    const unsubscribe = subscribeToLayerStackUpdate(handleStackUpdate);

    contentObserver.observe(element, { childList: true, subtree: true });
    document.addEventListener('focusin', handleFocusIn);
    element.addEventListener('focusout', handleFocusOut);
    element.addEventListener('keydown', handleKeyDown);

    return () => {
      contentObserver.disconnect();
      unsubscribe();
      document.removeEventListener('focusin', handleFocusIn);
      element.removeEventListener('focusout', handleFocusOut);
      element.removeEventListener('keydown', handleKeyDown);
    };
  };

  return {
    hold: (focusedElement) => {
      clearTimeout(returnTimer);
      cancelReturn(element);

      if (!isHeldBefore) {
        opener = getOpener(focusedElement);
      } else if (!isFocusLost() && !isFocusInside()) {
        /**
         * The element is opened again during its exit animation, and the focus
         * has already left it.
         */
        opener = document.activeElement;
      }

      isHeldBefore = true;

      if (ownLayer) {
        setLayerClosing(element, false);
      }

      stopListening = startListening();
      updateElementsBelow();

      /**
       * With `autoFocus` in the content the focus is already inside. Under
       * another layer the element waits for its turn.
       */
      if (!isFocusInside() && !hasLayerAbove()) {
        restoreFocus(firstFocused);
      }

      if (isFocusInside()) {
        lastFocused = document.activeElement as HTMLElement;
        lastFocusedInside = lastFocused;
        firstFocused ??= lastFocused;
      }
    },
    release: () => {
      stopListening?.();
      stopListening = undefined;

      startReturn(element, opener);

      if (ownLayer) {
        setLayerClosing(element, true);
      }

      /**
       * By the time of the timer a layer opened in the same update is already
       * above and keeps the focus. Enter that closed the element also does not
       * press the button that gets the focus back.
       */
      returnTimer = setTimeout(() => {
        const heir = findHeir(element);

        endReturn(element);

        if (heir && !hasLayerAbove() && !isFocusMoved()) {
          moveFocus(heir);
        }
      });
    },
    addOwnEvent: (event) => {
      ownEvent = event;
    },
    destroy: () => {
      ownLayer?.remove();
    },
  };
};
