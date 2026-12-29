import { createContext } from 'react';

/**
 * Flag, whether the options load, for the parts inside the button. The parts
 * outside it always get `false`.
 */
export const ButtonLoadingContext = createContext(false);
