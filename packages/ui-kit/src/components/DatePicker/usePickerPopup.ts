import { useId, useLayoutEffect, useRef, useState } from 'react';

export function usePickerPopup(
  isOpen: boolean | undefined,
  isDefaultOpen: boolean,
  onOpen: ((next: boolean) => void) | undefined
) {
  const [localOpen, setLocalOpen] = useState(isDefaultOpen);
  const controlled = useRef(isOpen !== undefined).current;
  const open = controlled ? Boolean(isOpen) : localOpen;
  const defaultId = useId();
  const [id, setId] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const focusOnOpen = useRef(false);
  const focusOnClose = useRef(false);

  function focusDay() {
    surface.current
      ?.querySelector<HTMLElement>('button[data-day][tabindex="0"]')
      ?.focus();
  }

  function request(next: boolean, focus = false) {
    if (id === null) {
      return;
    }

    if (open === next) {
      if (next && focus) {
        focusDay();
      }

      return;
    }

    focusOnOpen.current = next && focus;
    focusOnClose.current = !next && focus;

    if (!controlled) {
      setLocalOpen(next);
    }

    onOpen?.(next);
  }

  useLayoutEffect(() => {
    if (open && focusOnOpen.current) {
      focusDay();
    } else if (!open && focusOnClose.current) {
      input.current?.focus();
    }

    focusOnOpen.current = false;
    focusOnClose.current = false;
  }, [open]);

  return {
    id,
    open,
    defaultId,
    setId,
    anchor,
    setAnchor,
    input,
    surface,
    request,
  };
}
