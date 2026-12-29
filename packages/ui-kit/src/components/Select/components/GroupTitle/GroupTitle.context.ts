import { createContext, type RefObject } from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

export interface GroupTitleSlot {
  /**
   * Id that names the options of the group.
   */
  id: string;
  /**
   * Element of the title: the group scrolls the list on a click on it.
   */
  titleRef: RefObject<HTMLDivElement>;
  /**
   * Position among the shown titles.
   */
  index: number;
  /**
   * Number of the shown titles.
   */
  count: number;
  /**
   * Titles that stay in view while the list scrolls.
   */
  stickyTitles: StickyTitles;
}

/**
 * Place of the title, set by its group; null outside it.
 */
export const GroupTitleSlotContext = createContext<GroupTitleSlot | null>(null);
