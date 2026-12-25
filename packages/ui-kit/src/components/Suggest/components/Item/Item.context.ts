import { createContext } from 'react';

export interface ItemSlot {
  /**
   * Id of the `li` for `aria-activedescendant`.
   */
  id: string;
  /**
   * Flag, the option is highlighted by the mouse or the arrows.
   */
  isActive: boolean;
  /**
   * Flag, the option is the value.
   */
  isSelected: boolean;
  /**
   * Text to mark in the option; '' – nothing is marked.
   */
  highlight: string;
  /**
   * Selects the option.
   */
  onSelect: () => void;
  /**
   * Highlights the option.
   */
  onHover: () => void;
}

/**
 * Place and state of an option, set by the list; null outside it.
 */
export const ItemSlotContext = createContext<ItemSlot | null>(null);
