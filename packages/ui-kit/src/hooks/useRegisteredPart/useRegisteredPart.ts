import { useLayoutEffect } from 'react';

/**
 * Tells the modal about its optional part while the part is mounted.
 */
export const useRegisteredPart = <T>(
  value: T,
  onChange: (value: T | undefined) => void
) => {
  /**
   * The parent is updated before the browser paints.
   */
  useLayoutEffect(() => {
    onChange(value);

    return () => {
      onChange(undefined);
    };
  }, [value, onChange]);
};
