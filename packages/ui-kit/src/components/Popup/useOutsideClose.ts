import {
  type MouseEvent as ReactMouseEvent,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { useOnOutsideClick } from '@kommo-crm/react-hooks';

/**
 * Reports a click outside the panel and its trigger. Returns the click handler
 * of the panel for the capture phase: it marks the clicks that come through the
 * React tree from portals of the content.
 */
export const useOutsideClose = (
  surface: RefObject<HTMLDivElement>,
  anchor: HTMLElement,
  onClose: () => void
) => {
  const doc = anchor.ownerDocument;
  const insideClicks = useMemo(() => new WeakSet<Event>(), []);
  const isPressInside = useRef(false);

  useEffect(() => {
    const handlePress = (event: Event) => {
      const panel = surface.current;

      isPressInside.current =
        panel !== null && event.composedPath().includes(panel);
    };

    doc.addEventListener('pointerdown', handlePress, true);

    return () => doc.removeEventListener('pointerdown', handlePress, true);
  }, [doc, surface]);

  const closeOnOutsideClick = (event: MouseEvent) => {
    /**
     * A press that starts inside and ends outside gives a click outside.
     * `element.click()` has `detail` 0 and belongs to no press.
     */
    const isDragOut = isPressInside.current && event.detail !== 0;

    isPressInside.current = false;

    if (
      !isDragOut &&
      !insideClicks.has(event) &&
      !(event.target instanceof Node && anchor.contains(event.target))
    ) {
      onClose();
    }
  };

  const latest = useRef(closeOnOutsideClick);

  latest.current = closeOnOutsideClick;

  /**
   * The handler never changes while the panel is open: on a new handler
   * `useOnOutsideClick` moves the panel to the top of its stack, above
   * a nested panel that opened later.
   */
  const handler = useCallback((event: MouseEvent) => latest.current(event), []);

  useOnOutsideClick({ ref: surface, handler });

  return useCallback(
    (event: ReactMouseEvent) => {
      insideClicks.add(event.nativeEvent);
    },
    [insideClicks]
  );
};
