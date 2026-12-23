import { type MouseEvent, type RefObject, useCallback, useRef } from 'react';

/**
 * The longest pause between the clicks of a double click, in ms.
 */
const DOUBLE_CLICK_DELAY = 500;

/**
 * The longest distance between the taps of a double tap, in px.
 */
const DOUBLE_CLICK_DISTANCE = 20;

interface ClickPoint {
  x: number;
  y: number;
  time: number;
}

interface UseTitleClickParams {
  viewportRef: RefObject<HTMLElement>;
  scrollToGroup: (group: number) => void;
}

const getClickPoint = (event: MouseEvent): ClickPoint => ({
  x: event.clientX,
  y: event.clientY,
  time: event.timeStamp,
});

const isRepeated = (previous: ClickPoint, next: ClickPoint) =>
  next.time - previous.time < DOUBLE_CLICK_DELAY &&
  Math.hypot(next.x - previous.x, next.y - previous.y) < DOUBLE_CLICK_DISTANCE;

/**
 * Scrolls the list to the group of a clicked title. The scroll brings another
 * element under the pointer, so the second click of a double click is dropped:
 * it would select an option or go to another group.
 */
export const useTitleClick = ({
  viewportRef,
  scrollToGroup,
}: UseTitleClickParams) => {
  /**
   * Last click of the series that has scrolled the list; null – no click has.
   * We compare the points: `event.detail` does not count taps on iOS.
   */
  const scrollClickRef = useRef<ClickPoint | null>(null);

  const handleTitleClick = useCallback(
    (event: MouseEvent, group: number) => {
      const scrollTop = viewportRef.current?.scrollTop;

      scrollToGroup(group);

      if (viewportRef.current?.scrollTop !== scrollTop) {
        scrollClickRef.current = getClickPoint(event);
      }
    },
    [viewportRef, scrollToGroup]
  );

  const handleClickCapture = useCallback((event: MouseEvent) => {
    const point = getClickPoint(event);

    if (!scrollClickRef.current || !isRepeated(scrollClickRef.current, point)) {
      scrollClickRef.current = null;

      return;
    }

    scrollClickRef.current = point;
    event.preventDefault();
    event.stopPropagation();
  }, []);

  return { handleTitleClick, handleClickCapture };
};
