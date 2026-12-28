import { createContext, type MouseEvent, type ReactNode } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

export interface GroupSlot {
  /**
   * Position of the group among the shown groups.
   */
  index: number;
  /**
   * Number of the shown groups.
   */
  groupsCount: number;
  /**
   * Titles that stay in view while the list scrolls.
   */
  stickyTitles: StickyTitles;
  /**
   * Shown options of the group.
   */
  options: ReactNode;
  /**
   * Scrolls the list to the group at an index on a click on its title.
   */
  onTitleClick: (event: MouseEvent, index: number) => void;
}

/**
 * Place and shown options of a group, set by the list; null outside it.
 */
export const GroupSlotContext = createContext<GroupSlot | null>(null);
