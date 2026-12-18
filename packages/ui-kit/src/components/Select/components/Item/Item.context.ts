import { createContext } from 'react';

/**
 * Position of the option among the shown options, set by the options part;
 * null outside it.
 */
export const ItemIndexContext = createContext<number | null>(null);

/**
 * Id of the option for `aria-activedescendant`; null – the list box has
 * no search field, and the options keep the roles of a plain list.
 */
export const ItemIdContext = createContext<string | null>(null);
