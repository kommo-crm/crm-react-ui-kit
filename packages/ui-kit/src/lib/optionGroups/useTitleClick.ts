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
  /**
   * Distance from the left edge of the window, in px.
   */
  x: number;
  /**
   * Distance from the top edge of the window, in px.
   */
  y: number;
  /**
   * Time of the event, in ms.
   */
  time: number;
}

interface UseTitleClickParams {
  /**
   * Element that scrolls the list.
   */
  viewportRef: RefObject<HTMLElement>;
  /**
   * Puts the title at an index at its place on top of the list.
   */
  scrollToTitle: (titleIndex: number) => void;
}

const getClickPoint = (event: MouseEvent): ClickPoint => ({
  x: event.clientX,
  y: event.clientY,
  time: event.timeStamp,
});

/**
 * `event.detail` counts the clicks of a mouse with the pause that the system
 * sets. It does not count taps on iOS, so we compare the time too; 0 – a script
 * calls `click()`.
 */
const isRepeated = (previous: ClickPoint, event: MouseEvent) => {
  const { x, y, time } = getClickPoint(event);

  return (
    event.detail > 0 &&
    (event.detail > 1 || time - previous.time < DOUBLE_CLICK_DELAY) &&
    Math.hypot(x - previous.x, y - previous.y) < DOUBLE_CLICK_DISTANCE
  );
};

/**
 * Scrolls the list to the group of a clicked title. The scroll brings another
 * element under the pointer, so the second click of a double click is dropped:
 * it would select an option or go to another group.
 */
export const useTitleClick = ({
  viewportRef,
  scrollToTitle,
}: UseTitleClickParams) => {
  /**
   * Last click of the series that has scrolled the list; null – no click has.
   */
  const scrollClickRef = useRef<ClickPoint | null>(null);

  const handleTitleClick = useCallback(
    (event: MouseEvent, titleIndex: number) => {
      const scrollTop = viewportRef.current?.scrollTop;

      scrollToTitle(titleIndex);

      if (viewportRef.current?.scrollTop !== scrollTop) {
        scrollClickRef.current = getClickPoint(event);
      }
    },
    [viewportRef, scrollToTitle]
  );

  /**
   * Keeps the focus where it is: a press on an option takes it to the list.
   */
  const handleMouseDownCapture = useCallback((event: MouseEvent) => {
    const { current: scrollClick } = scrollClickRef;

    if (scrollClick && isRepeated(scrollClick, event)) {
      event.preventDefault();
    }
  }, []);

  const handleClickCapture = useCallback((event: MouseEvent) => {
    const { current: scrollClick } = scrollClickRef;

    if (scrollClick && isRepeated(scrollClick, event)) {
      scrollClickRef.current = getClickPoint(event);
      event.preventDefault();
      event.stopPropagation();
    } else {
      scrollClickRef.current = null;
    }
  }, []);

  return { handleTitleClick, handleMouseDownCapture, handleClickCapture };
};
