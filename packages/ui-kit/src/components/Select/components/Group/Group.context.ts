import {
  createContext,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';

import { type StickyTitles } from '@ui-kit/lib/optionGroups';

import { type SelectGroupTitleProps } from '../GroupTitle';

export interface GroupSlot {
  /**
   * Position of the group among the shown groups.
   */
  index: number;
  /**
   * Title of the group; null – the group has none.
   */
  title: ReactElement<SelectGroupTitleProps> | null;
  /**
   * Position of the title among the shown titles.
   */
  titleIndex: number;
  /**
   * Number of the shown titles.
   */
  titlesCount: number;
  /**
   * CSS height of the titles of the list; undefined – the list has none.
   */
  titleHeight: string | undefined;
  /**
   * Shown options of the group.
   */
  options: ReactNode;
  /**
   * Children of the group that are neither options nor its title.
   */
  rest: ReactNode;
  /**
   * Flag, the options are a listbox: the list box has a search field.
   */
  isListbox: boolean;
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
