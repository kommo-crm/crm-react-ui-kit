import { type RefObject, useLayoutEffect, useState } from 'react';

/**
 * Returns the width of the field while the list is shown: from the start of its
 * frame to the end of the icon, which `InlineInput` renders after the frame.
 */
export const useFrameWidth = (
  frame: HTMLElement | null,
  afterRef: RefObject<HTMLElement>,
  isShown: boolean
) => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!frame || !isShown) {
      return undefined;
    }

    /**
     * The frame gets narrower when the icon appears, so it is enough to
     * observe the frame.
     */
    const measure = () => {
      const { left, right } = frame.getBoundingClientRect();
      const after = afterRef.current?.getBoundingClientRect();

      setWidth(Math.max(right, after?.right ?? 0) - left);
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(frame);

    return () => observer.disconnect();
  }, [frame, afterRef, isShown]);

  return width;
};
