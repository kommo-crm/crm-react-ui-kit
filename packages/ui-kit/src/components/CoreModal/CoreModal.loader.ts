import { createContext, type MutableRefObject } from 'react';

/**
 * Moment the overlay of the loader appeared, by `performance.now()`. The loader
 * stands in place of the window while its code is loading, and the window that
 * replaces it takes its place without a blink.
 */
export const ModalLoaderContext = createContext<MutableRefObject<
  number | null
> | null>(null);
