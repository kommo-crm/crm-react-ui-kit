import {
  createContext,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

import { type GroupTitleProps } from '../GroupTitle';

export interface GroupSlot {
  /**
   * Title of the group; null – the group has none.
   */
  title: ReactElement<GroupTitleProps> | null;
  /**
   * Position of the title among the shown titles.
   */
  titleIndex: number;
  /**
   * Number of the shown titles.
   */
  titlesCount: number;
  /**
   * Titles that stay in view while the list scrolls.
   */
  stickyTitles: StickyTitles;
  /**
   * Shown options of the group.
   */
  options: ReactNode;
  /**
   * Scrolls the list to the title at an index on a click on it.
   */
  onTitleClick: (event: MouseEvent, titleIndex: number) => void;
}

/**
 * Place and shown options of a group, set by the list; null outside it.
 */
export const GroupSlotContext = createContext<GroupSlot | null>(null);
