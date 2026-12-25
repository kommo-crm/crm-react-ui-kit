import { useLayoutEffect, useState } from 'react';

/**
 * Returns the width of the field while the list is shown: from the start of its
 * frame to the end of the icon, which `InlineInput` renders after the frame.
 */
export const useFrameWidth = (
  frame: HTMLElement | null,
  after: HTMLElement | null,
  isShown: boolean
) => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!frame || !isShown) {
      return undefined;
    }

    const measure = () => {
      const { left, right } = frame.getBoundingClientRect();
      const end = after
        ? Math.max(right, after.getBoundingClientRect().right)
        : right;

      setWidth(end - left);
    };

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(frame);

    if (after) {
      observer.observe(after);
    }

    return () => observer.disconnect();
  }, [frame, after, isShown]);

  return width;
};
