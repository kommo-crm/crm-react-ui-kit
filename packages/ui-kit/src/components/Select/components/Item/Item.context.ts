import { createContext } from 'react';

/**
 * Position of the option among the shown options, set by the options part;
 * null outside it.
 */
export const ItemIndexContext = createContext<number | null>(null);
