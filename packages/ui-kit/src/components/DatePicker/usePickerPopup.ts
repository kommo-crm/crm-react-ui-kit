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

const tabbables = (root: ParentNode) =>
  Array.from(root.querySelectorAll<HTMLElement>(TABBABLE)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.matches(':disabled') &&
      !element.closest('[hidden], [inert]')
  );

/**
 * Returns the first control after the trigger in the page tab order, skipping
 * the popup: the popup is rendered at the end of the body, so the browser order
 * would lead from the calendar to the end of the page.
 */
const nextAfter = (trigger: HTMLElement, surface: HTMLElement) =>
  tabbables(trigger.ownerDocument).find(
    (element) =>
      !surface.contains(element) &&
      !trigger.contains(element) &&
      trigger.compareDocumentPosition(element) ===
        Node.DOCUMENT_POSITION_FOLLOWING
  );

const focusDay = (surface: HTMLDivElement | null) => {
  const grid = surface?.querySelector<HTMLElement>('[role="grid"]');

  if (grid) {
    focusActiveDay(grid, { preventScroll: true });
  }
};

export const usePickerPopup = (
  isOpen: boolean | undefined,
  isDefaultOpen: boolean,
  onOpen: ((next: boolean) => void) | undefined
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

      onOpen?.(next);
    },
    [id, open, controlled, onOpen]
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

      const inside = tabbables(panel);
      const edge = event.shiftKey ? inside[0] : inside[inside.length - 1];

      if (event.defaultPrevented || doc.activeElement !== edge) {
        return;
      }

      /**
       * Tab from the last control of the popup goes to the control after the
       * trigger and Shift+Tab from the first one goes to the trigger, as if the
       * popup stood right after the trigger in the page.
       */
      const target = event.shiftKey ? trigger : nextAfter(trigger, panel);

      tabFromInside = false;
      request(false);

      if (target) {
        event.preventDefault();
        target.focus();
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
