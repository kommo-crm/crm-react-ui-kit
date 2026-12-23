import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import { getPageLayers } from '@ui-kit/lib/layers/pageLayers';

import { focusActiveDay } from './components/Calendar/focusActiveDay';

const TABBABLE =
  'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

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
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled, input[type="hidden"]') &&
      !element.closest('[hidden], [inert]') &&
      isVisible(element)
  );

/**
 * Checks whether Tab from the focused element leaves the popup: no control of
 * the popup follows it, or precedes it for Shift+Tab, in the document order.
 */
const leavesPopup = (
  panel: HTMLElement,
  focused: Element,
  backward: boolean
) => {
  const position = backward
    ? Node.DOCUMENT_POSITION_PRECEDING
    : Node.DOCUMENT_POSITION_FOLLOWING;

  return !tabbables(panel).some(
    (element) => focused.compareDocumentPosition(element) === position
  );
};

const focusDay = (surface: HTMLDivElement | null) => {
  const grid = surface?.querySelector<HTMLElement>('[role="grid"]');

  if (grid) {
    focusActiveDay(grid, { preventScroll: true });
  }
};

export const usePickerPopup = (
  isOpen: boolean | undefined,
  isDefaultOpen: boolean,
  onOpenChange: ((next: boolean) => void) | undefined
) => {
  const [localOpen, setLocalOpen] = useState(isDefaultOpen);
  const controlled = useRef(isOpen !== undefined).current;
  const open = controlled ? Boolean(isOpen) : localOpen;
  const defaultId = useId();
  const [id, setId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const focusOnClose = useRef(false);

  const request = useCallback(
    (next: boolean, focus = false) => {
      if (id === null) {
        return;
      }

      if (open === next) {
        if (next && focus) {
          focusDay(surface.current);
        }

        return;
      }

      focusOnClose.current = !next && focus;

      if (!controlled) {
        setLocalOpen(next);
      }

      onOpenChange?.(next);
    },
    [id, open, controlled, onOpenChange]
  );

  useLayoutEffect(() => {
    if (open && anchor) {
      focusDay(surface.current);
    } else if (!open && focusOnClose.current) {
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
  }, [open, anchor]);

  useEffect(() => {
    if (!open || !anchor) {
      return;
    }

    const trigger = anchor;
    const doc = trigger.ownerDocument;
    let tabFromInside = false;

    const handleKey = (event: KeyboardEvent) => {
      const panel = surface.current;
      const top = getPageLayers(doc).snapshot().slice(-1)[0];
      const path = event.composedPath();

      tabFromInside =
        event.key === 'Tab' &&
        !!panel &&
        top?.surface === panel &&
        (path.includes(panel) || path.includes(trigger));

      if (!tabFromInside || !panel || !path.includes(panel)) {
        return;
      }

      const focused = doc.activeElement;

      if (
        event.defaultPrevented ||
        !focused ||
        !panel.contains(focused) ||
        !leavesPopup(panel, focused, event.shiftKey)
      ) {
        return;
      }

      tabFromInside = false;
      request(false);
      trigger.focus();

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

    const handleExit = (event: FocusEvent) => {
      if (!tabFromInside) {
        return;
      }

      tabFromInside = false;
      const next = event.relatedTarget as Node | null;

      if (!trigger.contains(next) && !surface.current?.contains(next)) {
        request(false);
      }
    };

    const reset = () => {
      tabFromInside = false;
    };

    doc.addEventListener('keydown', handleKey, true);
    doc.addEventListener('focusout', handleExit, true);
    doc.addEventListener('keyup', reset, true);

    return () => {
      doc.removeEventListener('keydown', handleKey, true);
      doc.removeEventListener('focusout', handleExit, true);
      doc.removeEventListener('keyup', reset, true);
    };
  }, [anchor, open, request]);

  return { id, open, defaultId, setId, anchor, setAnchor, surface, request };
};
