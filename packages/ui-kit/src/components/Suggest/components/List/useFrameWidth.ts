import { useLayoutEffect, useState } from 'react';

/**
 * Returns the width of the field while the list is shown.
 */
export const useFrameWidth = (frame: HTMLElement | null, isShown: boolean) => {
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    if (!frame || !isShown) {
      return undefined;
    }

    const measure = () => setWidth(frame.getBoundingClientRect().width);

    measure();

    const observer = new ResizeObserver(measure);

    observer.observe(frame);

    return () => observer.disconnect();
  }, [frame, isShown]);

  return width;
};
