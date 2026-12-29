import { createContext } from 'react';

export interface ItemSlot {
  /**
   * Position of the option among the shown options.
   */
  index: number;
  /**
   * Id of the option for `aria-activedescendant`; null – the list box has
   * no search field, and the options keep the roles of a plain list.
   */
  id: string | null;
}

/**
 * Place of the option among the shown options, set by the list or by the
 * options part; null outside them.
 */
export const ItemSlotContext = createContext<ItemSlot | null>(null);
