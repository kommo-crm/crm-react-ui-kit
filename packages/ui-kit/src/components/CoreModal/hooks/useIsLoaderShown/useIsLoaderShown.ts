import { useRef } from 'react';

/**
 * Tells whether the loader stands in place of the window. After the window is
 * shown, the loader doesn't come back while the component is mounted.
 */
export const useIsLoaderShown = (isLoading: boolean, isOpen: boolean) => {
  const hasBeenShownRef = useRef(false);

  /**
   * The content that is ready only during the exit animation is not mounted: its
   * effects would run in a closed window.
   */
  if (!isLoading && isOpen) {
    hasBeenShownRef.current = true;
  }

  return !hasBeenShownRef.current;
};
