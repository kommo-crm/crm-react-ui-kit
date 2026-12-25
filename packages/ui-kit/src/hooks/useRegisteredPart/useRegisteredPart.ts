import { useLayoutEffect } from 'react';

/**
 * Tells the modal about its optional part while the part is mounted. The layout
 * effect updates the parent before the browser paints.
 */
export const useRegisteredPart = <T>(
  value: T,
  onChange: (value: T | undefined) => void
) => {
  useLayoutEffect(() => {
    onChange(value);

    return () => {
      onChange(undefined);
    };
  }, [value, onChange]);
};
