import { createContext, type MouseEvent, type ReactNode } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

export interface GroupSlot {
  /**
   * Position of the group among the shown groups.
   */
  index: number;
  /**
   * Shown options of the group.
   */
  options: ReactNode;
  /**
   * Children of the group that are not options.
   */
  rest: ReactNode;
  /**
   * Flag, the options are a listbox: the list box has a search field.
   */
  isListbox: boolean;
  /**
   * Number of the shown groups.
   */
  groupsCount: number;
  /**
   * Titles that stay in view while the list scrolls.
   */
  stickyTitles: StickyTitles;
  /**
   * Scrolls the list to the group at an index on a click on its title.
   */
  onTitleClick: (event: MouseEvent, index: number) => void;
}

/**
 * Place and shown options of the group, set by the options part;
 * null outside it.
 */
export const GroupSlotContext = createContext<GroupSlot | null>(null);
