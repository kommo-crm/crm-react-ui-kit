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
   * Scrolls the list to the title at an index on a click on it.
   */
  onTitleClick: (event: MouseEvent, titleIndex: number) => void;
}

/**
 * Place and shown options of the group, set by the options part;
 * null outside it.
 */
export const GroupSlotContext = createContext<GroupSlot | null>(null);
