import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { KeyboardKey } from '@ui-kit/lib/keyboard';

import { focusActiveDay } from './components/Calendar/focusActiveDay';

const TABBABLE = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
]
  .map((selector) => `${selector}:not([tabindex^="-"], :disabled)`)
  .join();

/**
 * Checks whether the element is rendered and visible. `checkVisibility` is
 * missing in older browsers and in jsdom, where every element counts as
 * visible.
 */
const isVisible = (element: HTMLElement) =>
  typeof element.checkVisibility !== 'function' ||
  element.checkVisibility({ visibilityProperty: true });

const tabbables = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) => !element.closest('[hidden], [inert]') && isVisible(element)
  );

const isRadio = (element: Element): element is HTMLInputElement =>
  element.matches('input[type="radio"]');

/**
 * Checks whether the elements are radio buttons of one group, which is a single
 * stop for Tab.
 */
const isSameRadioGroup = (first: Element, second: Element) =>
  isRadio(first) &&
  isRadio(second) &&
  first.name !== '' &&
  first.name === second.name &&
  first.form === second.form;

/**
 * Checks whether Tab from the focused element leaves the popup: no control of
 * the popup follows it, or precedes it for Shift+Tab, in the document order.
 * Focus can also stand on the panel or on the grid, with the controls inside.
 */
const leavesPopup = (
  panel: HTMLElement,
  focused: Element,
  backward: boolean
) => {
  const order = [panel, ...panel.querySelectorAll('*')];
  const position = order.indexOf(focused);
  const rest = backward ? order.slice(0, position) : order.slice(position + 1);

  return !tabbables(panel).some(
    (element) => rest.includes(element) && !isSameRadioGroup(element, focused)
  );
};

export const usePickerPopup = (
  isOpen: boolean | undefined,
  isDefaultOpen: boolean,
  onOpenChange: ((next: boolean) => void) | undefined
) => {
  const [localOpen, setLocalOpen] = useState(isDefaultOpen);
  const controlled = useRef(isOpen !== undefined).current;
  const open = controlled ? Boolean(isOpen) : localOpen;
  const [id, setId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const surface = useRef<HTMLDivElement | null>(null);
  /**
   * Grid of the calendar in this root.
   */
  const grid = useRef<HTMLDivElement>(null);
  const focusOnClose = useRef(false);
  const focusedPanel = useRef<HTMLDivElement | null>(null);

  /**
   * After a click or a key inside, closing the popup returns focus to the
   * trigger, until a click outside. The active element does not tell it: the
   * button that closes the popup can be disabled by then and lose focus.
   */
  const markInside = useCallback(() => {
    focusOnClose.current = true;
  }, []);

  /**
   * React detaches the ref before it removes the panel, so the focus that the
   * removal drops is still inside. This covers a press outside that does not
   * take focus, for example on a toolbar button.
   */
  const setSurface = useCallback((panel: HTMLDivElement | null) => {
    const previous = surface.current;

    if (!panel && previous?.contains(previous.ownerDocument.activeElement)) {
      focusOnClose.current = true;
    }

    surface.current = panel;
  }, []);

  /**
   * Without a calendar of its own the content can hold another picker.
   */
  const focusDay = useCallback(() => {
    const target =
      grid.current ??
      surface.current?.querySelector<HTMLElement>('[role="grid"]');

    if (target) {
      focusActiveDay(target, { preventScroll: true });
    }
  }, []);

  const request = useCallback(
    (next: boolean, focus = false) => {
      if (id === null) {
        return;
      }

      if (open === next) {
        if (next && focus) {
          focusDay();
        }

        return;
      }

      focusOnClose.current = !next && focus;

      if (!controlled) {
        setLocalOpen(next);
      }

      onOpenChange?.(next);
    },
    [id, open, controlled, onOpenChange, focusDay]
  );

  useLayoutEffect(() => {
    if (open && anchor) {
      /**
       * The trigger can be replaced while the popup is open. The day takes
       * focus once for a panel, so the user stays on the control in use.
       */
      if (focusedPanel.current !== surface.current) {
        focusedPanel.current = surface.current;
        focusDay();
      }

      return;
    }

    focusedPanel.current = null;

    if (!open && focusOnClose.current) {
      /**
       * The update that closes the popup can also replace the trigger. The
       * effect runs again as soon as the new one is the anchor.
       */
      if (anchor && !anchor.isConnected) {
        return;
      }

      const active = anchor?.ownerDocument.activeElement;

      /**
       * Focus returns only when it was lost with the popup: the owner may close
       * the popup later, after the user has moved to another control.
       */
      if (!active || active === anchor?.ownerDocument.body) {
        anchor?.focus({ preventScroll: true });
      }

      focusOnClose.current = false;
    }
  }, [open, anchor, focusDay]);

  /**
   * A click outside cancels the return of focus. The window gets the click
   * before React does, so `DatePicker.Content` marks a click inside after it,
   * also when it comes from a portal of the content. A click on a parent of the
   * panel does not count: a press that starts inside and ends outside gives it.
   */
  useEffect(() => {
    const view = open ? anchor?.ownerDocument.defaultView : null;

    if (!view) {
      return;
    }

    const markOutside = (event: MouseEvent) => {
      if (!(event.target as Node).contains(surface.current)) {
        focusOnClose.current = false;
      }
    };

    view.addEventListener('click', markOutside, true);

    return () => view.removeEventListener('click', markOutside, true);
  }, [anchor, open]);

  const latestRequest = useRef(request);

  latestRequest.current = request;

  /**
   * Closes the popup when Tab leaves it. `DatePicker.Content` calls it for the
   * keys of its React tree, after the handlers of the controls inside.
   */
  const leaveByTab = (event: ReactKeyboardEvent) => {
    const panel = surface.current;
    const focused = anchor?.ownerDocument.activeElement;

    if (
      event.key !== KeyboardKey.TAB ||
      event.defaultPrevented ||
      !anchor ||
      !panel ||
      !focused ||
      !panel.contains(focused) ||
      !leavesPopup(panel, focused, event.shiftKey)
    ) {
      return;
    }

    request(false);
    anchor.focus();

    /**
     * The popup is rendered at the end of the body. Tab leaves it as if it
     * stood right after the trigger: focus moves to the trigger, and the
     * browser moves it on to the next control in its own tab order.
     * Shift+Tab stops at the trigger.
     */
    if (event.shiftKey) {
      event.preventDefault();
    }
  };

  /**
   * Closes the popup when Tab moves focus out of it past `leaveByTab`: from the
   * trigger, or from a control that the browser orders differently.
   */
  useEffect(() => {
    if (!open || !anchor) {
      return;
    }

    const doc = anchor.ownerDocument;
    let isTabPressed = false;

    const trackTab = (event: KeyboardEvent) => {
      const panel = surface.current;
      const path = event.composedPath();

      isTabPressed =
        event.key === KeyboardKey.TAB &&
        (path.includes(anchor) || (!!panel && path.includes(panel)));
    };

    const handleExit = (event: FocusEvent) => {
      if (!isTabPressed) {
        return;
      }

      isTabPressed = false;
      const next = event.relatedTarget as Node | null;

      if (!anchor.contains(next) && !surface.current?.contains(next)) {
        latestRequest.current(false);
      }
    };

    const reset = () => {
      isTabPressed = false;
    };

    doc.addEventListener('keydown', trackTab, true);
    doc.addEventListener('focusout', handleExit, true);
    doc.addEventListener('keyup', reset, true);

    return () => {
      doc.removeEventListener('keydown', trackTab, true);
      doc.removeEventListener('focusout', handleExit, true);
      doc.removeEventListener('keyup', reset, true);
    };
  }, [anchor, open]);

  return {
    id,
    open,
    setId,
    anchor,
    setAnchor,
    grid,
    setSurface,
    markInside,
    request,
    leaveByTab,
  };
};
