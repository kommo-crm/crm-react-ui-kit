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
      anchor?.focus({ preventScroll: true });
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
      const top = getPageLayers(doc).snapshot().slice(-1)[0];
      const path = event.composedPath();

      tabFromInside =
        event.key === 'Tab' &&
        !!surface.current &&
        top?.surface === surface.current &&
        (path.includes(surface.current) || path.includes(trigger));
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
